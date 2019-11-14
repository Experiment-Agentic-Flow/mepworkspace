/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { Entity } from '@contentselectorworkspacenew/shared/data-access-msds';
import { ControlType } from './controlType';

export interface Product extends Entity {
  manufacturerName: string;
  diameter1Description: string;
  diameter1: number;
  diameter2Description: string;
  diameter2: number;
  valveAngle: number;
  pressureStage: number;
  image: string;
  maximumPressureDifference: number;
  minimumMediumTemperature: number;
  maximumMediumTemperature: number;
  articleNumber: string;
  gtin: string;
  trimbimUrl: string;
  type: string;
  specification: string;
  portToPortLength: number;
  controlType: ControlType;
  etim: string;
  nominalVolumeFlowRate: number;
  connectionType: string;
  motorPower: number;
 // minimumPressureStage: number;
  // incomingDiameter: number;
  // outgoingDiameter: number;
}
