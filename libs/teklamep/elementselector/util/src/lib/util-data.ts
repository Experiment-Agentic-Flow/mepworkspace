/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  FilterItem,
  Property,
  diameter1,
  diameter1Nominal,
  diameter1Description,
  diameter2,
  diameter2Description,
  diameter3,
  diameter3Description,
  diameter4,
  diameter4Description,
  height1,
  height1Description,
  height2,
  height2Description,
  height3,
  height3Description,
  width1,
  width1Description,
  width2,
  width2Description,
  width3,
  width3Description,
} from '@hcworkspace/teklamep/shared/content-service';

/**
 *  translation key for placeholder labels
 */
export const noProductLinesMessage = 'noProductLineSelected';
export const noResults = 'noResults';
export const noDataToDisplay = 'noDataToDisplay';

/**
 *  consts
 */
export const noPropValue = '-';
export const emptyString = '';
export const pipeProductClasses = ['pipe'];
export const pipeFittingsProductClasses = ['elbow', 'union', 'coupling', 'cross', 'cap', 'reducer', 'tee', 'saddle'];

/**
 *  translation keys are needed in categoriesMap
 */
export const incomingDiameterTranslateKey = 'incomingDiameterES';
export const outgoingDiameterTranslateKey = 'outgoingDiameterES';
export const incomingHeightTranslateKey = 'incomingHeight';
export const incomingWidthTranslateKey = 'incomingWidth';
export const outgoingHeightTranslateKey = 'outgoingHeight';
export const outgoingWidthTranslateKey = 'outgoingWidth';
export const diameterTranslateKey = 'diameter';
export const heightTranslateKey = 'height';
export const widthTranslateKey = 'width';
export const typeTranslateKey = 'type';
export const branchTranslateKey = 'branchDiameter';
export const branchHeightTranslateKey = 'branchHeight';
export const branchWidthTranslateKey = 'branchWidth';
export const secondBranchTranslateKey = 'secondBranchDiameter';
export const pressureStageTranslateKey = 'pressureStage';
export const searchModeContains = 'contains';

export const RoundRectangularShape = 'Round - Rectangular';
export const RectangularRoundShape = 'Rectangular - Round';
export const RectangularShape = 'Rectangular';
export const RoundShape = 'Round';

const type = {
  propertyName: typeTranslateKey,
  translationKey: typeTranslateKey,
  searchMode: searchModeContains,
};

const incomingDiameter = {
  propertyName: diameter1Description,
  translationKey: incomingDiameterTranslateKey,
  sortingPropertyName: diameter1,
};

const incomingHeight = {
  propertyName: height1Description,
  translationKey: incomingHeightTranslateKey,
  sortingPropertyName: height1,
};

const incomingWidth = {
  propertyName: width1Description,
  translationKey: incomingWidthTranslateKey,
  sortingPropertyName: width1,
};

const outgoingHeight = {
  propertyName: height2Description,
  translationKey: outgoingHeightTranslateKey,
  sortingPropertyName: height2,
};

const outgoingWidth = {
  propertyName: width2Description,
  translationKey: outgoingWidthTranslateKey,
  sortingPropertyName: width2,
};

const branchHeight3 = {
  propertyName: height3Description,
  translationKey: branchHeightTranslateKey,
  sortingPropertyName: height3,
};

const branchWidth3 = {
  propertyName: width3Description,
  translationKey: branchWidthTranslateKey,
  sortingPropertyName: width3,
};

const diameter = {
  propertyName: diameter1Description,
  translationKey: diameterTranslateKey,
  sortingPropertyName: diameter1,
};

const nominalDiameter = {
  propertyName: diameter1Description,
  translationKey: diameterTranslateKey,
  sortingPropertyName: diameter1,
  flexiblePropertyName: diameter1Nominal,
};

const height = {
  propertyName: height1Description,
  translationKey: heightTranslateKey,
  sortingPropertyName: height1,
};

const width = {
  propertyName: width1Description,
  translationKey: widthTranslateKey,
  sortingPropertyName: width1,
};

const branchDiameter2 = {
  propertyName: diameter2Description,
  translationKey: branchTranslateKey,
  sortingPropertyName: diameter2,
};

const outgoingDiameter = {
  propertyName: diameter2Description,
  translationKey: outgoingDiameterTranslateKey,
  sortingPropertyName: diameter2,
};

const branchDiameter3 = {
  propertyName: diameter3Description,
  translationKey: branchTranslateKey,
  sortingPropertyName: diameter3,
};

const secondBranchDiameter = {
  propertyName: diameter4Description,
  translationKey: secondBranchTranslateKey,
  sortingPropertyName: diameter4,
};

/**
 * discipline list
 */
export const disciplines: FilterItem[] = [
  {
    id: 'Piping',
    name: 'Piping',
  },
  {
    id: 'Ventilation',
    name: 'Ventilation',
  },
];

// disciplines enum 
export enum Discipline {
  /// Piping
  Piping = 'Piping',
  /// Ventilation
  Ventilation = 'Ventilation',
}

/**
 *  categories map
 */
export const pipeCategories: Map<string, Property[]> = new Map([['pipe', [type, nominalDiameter]]]);
export const ductRoundCategories: Map<string, Property[]> = new Map([['duct Round', [type, nominalDiameter]]]);
export const ductRectangularCategories: Map<string, Property[]> = new Map([['duct', [type, height, width]]]);

export const pipeFittingsCategories: Map<string, Property[]> = new Map([
  ['elbow', [type, incomingDiameter, outgoingDiameter]],

  ['union', [type, incomingDiameter, outgoingDiameter]],

  ['coupling', [type, incomingDiameter, outgoingDiameter]],
  ['cross', [type, incomingDiameter, outgoingDiameter, branchDiameter3, secondBranchDiameter]],
  ['cap', [type, diameter]],
  ['reducer', [type, incomingDiameter, outgoingDiameter]],
  ['saddle', [type, diameter, branchDiameter2]],
  ['tee', [type, incomingDiameter, outgoingDiameter, branchDiameter3]],
]);
export const ductFittingsCategories: Map<string, Property[]> = new Map([
  ['elbow', [type, incomingHeight, incomingWidth, outgoingHeight, outgoingWidth]],
  ['reducer', [type, incomingHeight, incomingWidth, outgoingHeight, outgoingWidth]],
  ['tee', [type, incomingHeight, incomingWidth, outgoingHeight, outgoingWidth, branchHeight3, branchWidth3]],
  ['saddle', [type, incomingHeight, incomingWidth, outgoingHeight, outgoingWidth]],
  ['coupling', [type, incomingHeight, incomingWidth, outgoingHeight, outgoingWidth]],
]);

export const ductRoundRectangularFittingsCategories: Map<string, Property[]> = new Map([['saddle', [type, diameter]]]);

export const ductRectangularRoundFittingsCategories: Map<string, Property[]> = new Map([
  ['saddle', [type, height, width, branchDiameter2]],
  ['tee', [type, incomingHeight, incomingWidth, outgoingHeight, outgoingWidth, diameter]],
  ['reducer', [type, incomingHeight, incomingWidth, outgoingDiameter]],
]);

export const shapesFittings: Map<string, Map<string, Property[]>> = new Map([
  [RoundShape, pipeFittingsCategories],
  [RectangularShape, ductFittingsCategories],
  [RoundRectangularShape, ductRoundRectangularFittingsCategories],
  [RectangularRoundShape, ductRectangularRoundFittingsCategories],
]);

export const unspecifiedCategoriesMap: Map<string,Record<string, string>>=new Map([[RectangularShape, {
  'duct': 'FLOWPATHRECT',
  'elbow':'BENDRECT',
  'tee':'TEERECT', 
  'coupling':'COUPLINGRECT',
  'reducer':'REDUCERRECT'
}]]);

/**
 * scss classes
 */
export const redMarginDropdown = 'red-margins';
export const dropdownContent = '.dx-dropdownlist-popup-wrapper.dx-popup-wrapper .dx-overlay-content';
export const noTopMarginDropdown = 'no-top-margin';
export const treeViewItem = 'dx-treeview-item';
export const textEditor = 'dx-texteditor-input';
export const textBoxId = 'treeview-text-box';
export const selectedClassName = 'selected-tree-item';
export const treeViewNodeLeaf = 'dx-treeview-node-is-leaf';
export const stateFocused = 'dx-state-focused';
export const focusedTreeNode = 'dx-treeview-node dx-state-focused';
export const focusedListItem = 'dx-item dx-list-item dx-state-focused';
export const listId = 'property-list';
export const stateDisabled = 'dx-state-disabled';
export const keyCodes = {
  BackSpace: 8,
  Tab: 9,
  ArrowUp: 38,
  ArrowDown: 40,
  Delete: 46,
};
export const keyEvent = {
  KeyUp: 'keyup',
};
export const eventType = {
  DxClick: 'dxclick',
};
