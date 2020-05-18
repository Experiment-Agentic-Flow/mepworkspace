/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { Entity } from '@contentselectorworkspacenew/shared/data-access-msds';

export interface Product extends Entity {
  manufacturerName: string;
  diameter1Description: string;
  diameter1DisplayingValue: string;
  diameter1: string;
  diameter2Description: string;
  diameter2DisplayingValue: string;
  diameter2: string;
  valveAngle: string;
  pressureStage: string;
  image: string;
  maximumPressureDifference: string;
  temperatureRange: string;
  minimumMediumTemperature: string;
  maximumMediumTemperature: string;
  articleNumber: string;
  gtin: string;
  trimbimUrl: string;
  type: string;
  specification: string;
  portToPortLength: number;
  portToPortLengthDisplayingValue: string;
  controlType: string;
  etim: string;
  nominalVolumeFlowRate: string;
  connectionType: string;
  motorPower: string;
  dischargeHead: string;
}
