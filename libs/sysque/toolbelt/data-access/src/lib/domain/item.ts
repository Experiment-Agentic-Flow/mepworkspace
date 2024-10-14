/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TooltipItem } from './tooltip-item';
import { ImageDescriptionType } from '../../../../../shared/ui/src/lib/enums/image-description-type';

export interface Item {
  descriptionInstance: string;
  descriptionType: string;
  id: string;
  isDefault: boolean;
  defaultFor: string;
  displayPosition: string;
  position: string;
  image: string;
  isDisabled: boolean;
  tooltipItems: TooltipItem[];
  tooltipVisible?: boolean;
  specId: string;

  // On mouse over properties
  name: string;
  fittingType: string;
  connectors: string;
  shape: string;
  lengthTooltip: string;
  manufacturer: string;
  sizeRange: string;
  serviceType: string;
  serviceTypeColor: string;
  bendRadius: string;
  leadLength: string;
  angle: string;
  category: string;

  //hanger properties
  unit: string;
  spacing: string;
  distFromFittings: string;
  distFromCoupling: string;
  distFromBeam: string;
  diameter: string;
  centerRadius: string;
  depth: string;
  width: string;
  height: string;
  errorHangerRodLength: string;
  errorHangerColor: string;
  rodDiameter: string;
  noOverride: boolean;

  //right click context menu properties
  itemType: string;
  isEditViewSettings: boolean;
  isHanger: string;
  isSysQueConnectOn: boolean;
  offsetType: string;
  bendType: string;
  imageDescriptionType: ImageDescriptionType;
  itemPath: string;
  isToolTipOn: boolean;

  //Copy state properties
  isCopyState?: boolean;
}
