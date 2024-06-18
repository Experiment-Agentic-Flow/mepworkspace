/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class FittingPrioritizationRowVm {
    public order: string;
    public label: string;
    public index: string;
    public shape: string;
    public fittingType: string;
    public selected?: boolean;
  
    constructor(order: string, shape: string, fittingType: string, label: string = '', index: string = '') {
      this.order = order;
      this.shape = shape;
      this.fittingType = fittingType;
      this.label = label;
      this.index = index;
    }
  }
  