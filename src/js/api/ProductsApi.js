export class ProductsApi {
  #apiUrl = 'https://dummyjson.com/products';
  #defaultColors = [
    { id: 'black', name: 'Charcoal Black', hex: '#141718' },
    { id: 'sand', name: 'Warm Sand', hex: '#d6cbb9' },
    { id: 'sage', name: 'Sage Green', hex: '#7a8b7b' },
    { id: 'slate', name: 'Slate Gray', hex: '#4b5563' },
  ];

  constructor() {}

  #withCartDefaults(product) {
    return {
      ...product,
      colors: this.#defaultColors,
      quantity: product.stock >= 1 ? 1 : 0,
      selectedColor: this.#defaultColors[0],
    };
  }

  async searchProducts(query, limit = 6) {
    try {
      const res = await fetch(
        `${this.#apiUrl}/search?q=${encodeURIComponent(query)}&limit=${limit}&select=id,title,price,thumbnail,category,rating`,
      );
      if (!res.ok) throw new Error(`searchProducts - ответил с ошибкой (${res.status})`);
      const data = await res.json();
      console.log('searchProducts', data);
      return data.products;
    } catch (err) {
      console.error(err);
    }
  }

  async getProductsByLimit(limit = 8) {
    try {
      const res = await fetch(`${this.#apiUrl}?limit=${limit}`);
      if (!res.ok) throw new Error(`getProductsByLimit - ответил с ошибкой (${res.status})`);
      const data = await res.json();
      console.log('getProductsByLimit', data);
      return data.products.map((product) => this.#withCartDefaults(product));
    } catch (err) {
      console.error(err);
    }
  }

  async getRecommendations(category, excludeId, limit = 4) {
    try {
      const res = await fetch(`${this.#apiUrl}/category/${category}?limit=${limit + 1}`);
      if (!res.ok) throw new Error(`getRecommendations - ответил с ошибкой (${res.status})`);
      const data = await res.json();
      console.log('getRecommendations', data);
      return data.products
        .filter((product) => product.id !== Number(excludeId))
        .slice(0, limit)
        .map((product) => this.#withCartDefaults(product));
    } catch (err) {
      console.error(err);
    }
  }

  async getCatalogByCategories({ category = 'all', limit = 20, skip = 0, sortBy = '' } = {}) {
    try {
      const endpoint =
        !category || category === 'all' ? this.#apiUrl : `${this.#apiUrl}/category/${category}`;

      const params = new URLSearchParams({ limit, skip });

      const [sort, order] = sortBy?.split('-') ?? [];
      if (sort && order) {
        params.set('sortBy', sort);
        params.set('order', order);
      }

      const res = await fetch(`${endpoint}?${params}`);
      const data = await res.json();

      return data.products.map((product) => this.#withCartDefaults(product));
    } catch (err) {
      console.error(err);
    }
  }

  async getCategories() {
    try {
      const res = await fetch(`${this.#apiUrl}/category-list`);

      if (!res.ok) throw new Error(`getCategories - ответил с ошибкой (${res.status})`);
      const data = await res.json();
      data.unshift('all');
      console.log(data);

      return data;
    } catch (err) {
      console.error(err);
    }
  }

  async getDetailProductById(id) {
    try {
      const res = await fetch(`${this.#apiUrl}/${id}`);
      if (!res.ok) throw new Error(`getDetailProductById - ответил с ошибкой (${res.status})`);
      const data = await res.json();

      console.log(this.#withCartDefaults(data));

      // api нищии... фууууу ;)
      return {
        ...this.#withCartDefaults(data),
        specs: [
          {
            title: 'Technical Specifications',
            description: `Weight: ${data.weight} g · Dimensions: ${data.dimensions.width} × ${data.dimensions.height} × ${data.dimensions.depth} cm · Warranty: ${data.warrantyInformation}`,
          },
          {
            title: 'Shipping & Returns',
            description: `${data.shippingInformation} · ${data.returnPolicy}`,
          },
        ],
      };
    } catch (err) {
      console.error(err);
    }
  }
}
