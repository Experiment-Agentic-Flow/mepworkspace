/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export interface SysqueNumberBoxVM{
    label: string;
    value: number;
    isMetric?: boolean;
    isInFeet?: boolean;
    isAngle?: boolean;
    height?: string;
    width?: string;
    disabled?: boolean;
    minValue?: number;
  }