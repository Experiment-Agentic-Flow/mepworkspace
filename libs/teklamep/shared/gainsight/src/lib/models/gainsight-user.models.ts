/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { IUser } from '@hcworkspace/teklamep/shared/user-info';

export class GainsightUser implements IUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  localization: string;
}
