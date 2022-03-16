/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class SliderFilterItem {
  constructor(id: string, value: string, disabled: boolean = false) {
    this.id = id;
    this.value = value;
    this.disabled = disabled;
  }
  id: string;
  value: string;
  disabled: boolean;
}

export class SliderFilter {
  data: Array<SliderFilterItem>;
  label: string;
}
