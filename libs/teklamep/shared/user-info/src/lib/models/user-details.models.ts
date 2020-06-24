/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export interface IUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  signUpDate: number;
}

export interface IUserInfo {
  email: string;
  address: Address;
  userCreateTimeStamp: Date;
  uuid: string;
  given_name: string;
  family_name: string;
}

export class UserDetails implements IUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  signUpDate: number;
  country: string;
}

interface Address {
  country: string;
}
