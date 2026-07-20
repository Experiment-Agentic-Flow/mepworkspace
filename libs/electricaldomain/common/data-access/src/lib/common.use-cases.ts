import { DeviceType, DeviceUseCase, VoltageLevel } from './common.models';

export const LV_OCPD_USE_CASE: DeviceUseCase = {
  voltageLevel: VoltageLevel.LowVoltage,
  deviceType: DeviceType.Ocpd,
};

export const LV_RCD_USE_CASE: DeviceUseCase = {
  voltageLevel: VoltageLevel.LowVoltage,
  deviceType: DeviceType.Rcd,
};

export const LV_AFDD_USE_CASE: DeviceUseCase = {
  voltageLevel: VoltageLevel.LowVoltage,
  deviceType: DeviceType.Afdd,
};
