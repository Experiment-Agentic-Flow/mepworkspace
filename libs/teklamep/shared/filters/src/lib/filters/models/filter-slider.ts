/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class SliderFilterItem {
  constructor(id: string, value: string){
    this.id = id;
    this.value = value;
  }
  id: string;
  value: string;
}

export class SliderFilter {
  data: Array<SliderFilterItem>;
  label: string;
}
