/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class SystemManagerRowVm {
  public order: string;
  public switchValue: boolean;
  public label: string;
  public index: string;
  public shape: string;
  public selected?: boolean;

  constructor(order: string, shape: string, switchValue: boolean = false, label: string = '', index: string = '') {
    this.order = order;
    this.shape = shape;
    this.switchValue = switchValue;
    this.label = label;
    this.index = index;
  }
}
