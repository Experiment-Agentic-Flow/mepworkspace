/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { IUser } from 'libs/shared/user-info/src/lib/models/user-details.models';

export class GainsightUser implements IUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  signUpDate: number;
}
