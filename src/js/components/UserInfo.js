import { USER_DATA } from '../userData.js';

export class UserInfo {
  constructor(userData) {
    this.getUserGeolocation();

    this.userData = userData;
  }

  getUserGeolocation() {
    navigator.geolocation.watchPosition(
      (res) => {
        console.log(res);
      },
      (err) => {
        throw new Error(err.message);
      },
    );
  }
}

const userInfo = new UserInfo(USER_DATA);
