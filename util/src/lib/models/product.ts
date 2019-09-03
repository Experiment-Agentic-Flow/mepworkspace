/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { Entity } from '@contentselectorworkspacenew/shared/data-access-msds';

export interface Product extends Entity {
  manufacturerName: string;
  diameter1Description: string;
  diameter1: number;
  valveAngle: string;
  pressureStage: string;
  image: string;
  maximumPressureDifference: string;
  minimumMediumTemperature: string;
  maximumMediumTemperature: string;
  articleNumber: string;
  gtin: string;
  trimbimUrl: string;
}
