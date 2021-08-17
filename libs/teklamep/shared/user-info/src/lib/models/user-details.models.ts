/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export interface IUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface IUserInfo {
  email: string;
  sub: string;
  given_name: string;
  family_name: string;
  locale: string;
}

export class UserDetails implements IUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  localization: string;
}
