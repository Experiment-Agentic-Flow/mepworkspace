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

export const ElementCategory = new Map<string, string>([
  ['0', 'Element(s)'],
  ['1', 'Bend'],
  ['2', 'Bracket'],
  ['3', 'Connection'],
  ['4', 'Coupling'],
  ['5', 'Groove Coupling'],
  ['6', 'Endpiece Cover'],
  ['7', 'Endpiece Flange'],
  ['8', 'Flange'],
  ['9', 'Flowpath'],
  ['10', 'Access Piece'],
  ['11', 'Compensator'],
  ['12', 'Reducer'],
  ['13', 'Saddle'],
  ['14', 'Tee'],
  ['15', 'Double Tee'],
  ['16', 'Rectangular Flowpath'],
  ['17', 'Rectangular Bend'],
  ['18', 'Rectangular Reducer'],
  ['19', 'Rectangular Tee'],
  ['20', 'Circular Saddle'],
  ['21', 'Rectangular To Circular Reducer'],
  ['22', 'Rectangular To Circular Tee'],
  ['23', 'Rectangular Saddle'],
  ['24', 'Circular To Rectangular Saddle'],
  ['24', 'Rectangular To Circular Saddle']
]);