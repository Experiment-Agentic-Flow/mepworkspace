import { AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { ConnectableLine, ConnectedObject } from '../common/fabric.common-connection-props';
import { MiscFabricGroupType } from '../fabric.group-type';

type FabricScaleCalibrationCommonProps = {
  id: string;
  groupType: MiscFabricGroupType.scaleCalibration;
};

export type FabricScaleCalibrationCircle = FabricScaleCalibrationCommonProps &
  ConnectedObject<FabricScaleCalibrationLine> &
  fabric.Circle & {
    type: AnnotationType.circle;
  };

export type FabricScaleCalibrationLine = FabricScaleCalibrationCommonProps & ConnectableLine;

export type FabricScaleCalibrationObject = FabricScaleCalibrationCircle | FabricScaleCalibrationLine;
