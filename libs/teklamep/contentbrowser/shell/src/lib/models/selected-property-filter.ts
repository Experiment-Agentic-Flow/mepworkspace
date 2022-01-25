/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { PropertyPath } from '@hcworkspace/teklamep/shared/content-service';

export interface SelectedPropertyFilter {
  propertyPath: PropertyPath;
  values: string[];
}
