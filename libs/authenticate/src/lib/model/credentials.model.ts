export class Credentials {
    username: string;
    password: string;
  }

  export class Product {
    consumerKey: string;
    consumerSecret: string;
    redirectUrl: string;
  }
  
  // dev note: use interface instead of class if object is immutable
  
//   export class Session {
//     uuid: string;
//     expires: string;
//     accessToken: string;
//     idToken: string;
//     name: string;
//     email: string;
//     roles: string[];
//     jwt: string;
//   }
  