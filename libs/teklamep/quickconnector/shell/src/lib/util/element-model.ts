/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

export class UniqueArticleData {
  count: number;
  trimbleId: string;
  descriptionToDisplay: string;
  trimbnail: string;
}

export class NodeSolution {
  image: string;
  nodeSolutionJson: string;
  uniqueArticleData: UniqueArticleData[];
}

export class Entity {
  id: string;
  catalogArticleProperties: Object;
  trimbnail: string;
}

export interface Vector3 {
  X: number;
  Y: number;
  Z: number;
}

export interface Origin {
  X: number;
  Y: number;
  Z: number;
}

export interface Transform {
  AxisX: Vector3;
  AxisY: Vector3;
  AxisZ: Vector3;
  Origin: Origin
}

export const selectedItemCss = 'selected-item';
