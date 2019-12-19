/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { Entity } from '@contentselectorworkspacenew/shared/data-access-msds';

export interface Product extends Entity {
  manufacturerName: string;
  diameter1Description: string;
  diameter1DisplayingValue: string;
  diameter1: number;
  diameter2Description: string;
  diameter2DisplayingValue: string;
  diameter2: number;
  valveAngle: number;
  pressureStage: number;
  image: string;
  maximumPressureDifference: number;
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
  nominalVolumeFlowRate: number;
  connectionType: string;
  motorPower: number;
  dischargeHead: number;
}
