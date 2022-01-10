/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DropdownFilter, SliderFilter } from '@hcworkspace/teklamep/shared/filters';

export class CbDropdownFilter extends DropdownFilter {
  propertyPath: string;
  isStabiProperty: boolean;
}

export class CbSliderFilter extends SliderFilter {
  propertyPath: string;
  isStabiProperty: boolean;
}
