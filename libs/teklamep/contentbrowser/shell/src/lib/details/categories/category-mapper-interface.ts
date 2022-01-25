/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';

export interface ICategoryMapper {
  getListMap(): DetailProperty[];
  getDetailsMap(): DetailProperty[];
  createCategoryFilters(): void;
}
