import { ConnectableLine, ConnectedObject } from './common-fabric-props';
import { MiscFabricGroupType } from './fabric.group-type';

type FabricScaleCalibrationCommonProps = {
  groupType: MiscFabricGroupType.scaleCalibration;
};

export type FabricScaleCalibrationCircle = FabricScaleCalibrationCommonProps &
  ConnectedObject<FabricScaleCalibrationLine> &
  fabric.Circle;

export type FabricScaleCalibrationLine = FabricScaleCalibrationCommonProps & ConnectableLine;

export type FabricScaleCalibrationObject = FabricScaleCalibrationCircle | FabricScaleCalibrationLine;
