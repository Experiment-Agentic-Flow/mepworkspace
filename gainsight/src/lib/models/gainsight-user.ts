/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { IUser } from '@contentselectorworkspacenew/shared/user-info';

export class GainsightUser implements IUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  signUpDate: number;
}
