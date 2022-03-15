/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { FilterValueType } from '@hcworkspace/teklamep/contentbrowser/util';
import { PropertyPath } from '@hcworkspace/teklamep/shared/content-service';

export interface SelectedPropertyFilter {
  propertyPath: PropertyPath;
  values: string[];
  valuesType: FilterValueType;
}
