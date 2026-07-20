/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TooltipItem } from '../../../../../../toolbelt/data-access/src/lib/domain/tooltip-item';

export interface ITooltip {
  tooltipItems: TooltipItem[];
  fittingName: string;
  target: string;
  isHidden: boolean;
}

export interface IHTMLContent {
  templateName: string;
  data: string | string[];
}
