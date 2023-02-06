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
  connectingElemDiameterDescription,
  connectingElemDiameter,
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

export const elbowFittingName = 'elbow';
export const unionFittingName = 'union';
export const couplingFittingName = 'coupling';
export const crossFittingName = 'cross';
export const capFittingName = 'cap';
export const reducerFittingName = 'reducer';
export const saddleFittingName = 'saddle';
export const teeFittingName = 'tee';
export const ductName = 'duct';
export const ductRoundName = 'duct round';
export const pipeName = 'pipe';

export const pipeProductClasses = [pipeName];
export const pipeFittingsProductClasses = [
  elbowFittingName,
  unionFittingName,
  couplingFittingName,
  crossFittingName,
  capFittingName,
  reducerFittingName,
  teeFittingName,
  saddleFittingName,
];

/**
 *  translation keys are needed in categoriesMap
 */
export const incomingDiameterTranslateKey = 'incomingDiameterES';
export const outgoingDiameterTranslateKey = 'outgoingDiameterES';
export const incomingOutgoingDiameterTranslateKey = 'incomingOutgoingDiameter';
export const incomingHeightTranslateKey = 'incomingHeight';
export const incomingWidthTranslateKey = 'incomingWidth';
export const outgoingHeightTranslateKey = 'outgoingHeight';
export const outgoingWidthTranslateKey = 'outgoingWidth';
export const incomingOutgoingHeightTranslateKey = 'incomingOutgoingHeight';
export const incomingOutgoingWidthTranslateKey = 'incomingOutgoingWidth';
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

const incomingOutgoingDiameter = {
  propertyName: diameter1Description,
  translationKey: incomingOutgoingDiameterTranslateKey,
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

const incomingOutgoingWidth = {
  propertyName: width1Description,
  translationKey: incomingOutgoingWidthTranslateKey,
  sortingPropertyName: width1,
};

const incomingOutgoingHeight = {
  propertyName: height1Description,
  translationKey: incomingOutgoingHeightTranslateKey,
  sortingPropertyName: height1,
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

const connectingDiameter = {
  propertyName: connectingElemDiameterDescription,
  translationKey: branchTranslateKey,
  sortingPropertyName: connectingElemDiameter,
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
export const pipeCategories: Map<string, Property[]> = new Map([[pipeName, [type, nominalDiameter]]]);
export const ductRoundCategories: Map<string, Property[]> = new Map([[ductName, [type, nominalDiameter]], [ductRoundName , [type, nominalDiameter]]]);
export const ductRectangularCategories: Map<string, Property[]> = new Map([[ductName, [type, height, width]]]);

export const pipeFittingsCategories: Map<string, Property[]> = new Map([
  [elbowFittingName, [type, incomingOutgoingDiameter]],
  [unionFittingName, [type, incomingDiameter, outgoingDiameter]],
  [couplingFittingName, [type, incomingDiameter, outgoingDiameter]],
  [crossFittingName, [type, incomingDiameter, outgoingDiameter, branchDiameter3, secondBranchDiameter]],
  [capFittingName, [type, diameter]],
  [reducerFittingName, [type, incomingDiameter, outgoingDiameter]],
  [saddleFittingName, [type, diameter, branchDiameter2]],
  [teeFittingName, [type, incomingDiameter, outgoingDiameter, branchDiameter3]],
]);

export const ductRoundFittingsCategories: Map<string, Property[]> = new Map([
  [elbowFittingName, [type, incomingOutgoingDiameter]],
  [reducerFittingName, [type, incomingDiameter, outgoingDiameter]],
  [teeFittingName, [type, incomingDiameter, outgoingDiameter, branchDiameter3]],
  [saddleFittingName, [type, diameter, branchDiameter2]],
  [couplingFittingName, [type, incomingDiameter, outgoingDiameter]],
  [capFittingName, [type, diameter]],
]);

export const ductRectFittingsCategories: Map<string, Property[]> = new Map([
  [elbowFittingName, [type, incomingHeight, incomingWidth, outgoingHeight, outgoingWidth]],
  [reducerFittingName, [type, incomingHeight, incomingWidth, outgoingHeight, outgoingWidth]],
  [teeFittingName, [type, incomingOutgoingHeight, incomingOutgoingWidth, branchHeight3, branchWidth3]],
  [saddleFittingName, [type, incomingOutgoingHeight, incomingOutgoingWidth]],
  [couplingFittingName, [type, incomingOutgoingHeight, incomingOutgoingWidth]],
  [capFittingName, [type, height, width]],
]);

export const ductRoundRectangularFittingsCategories: Map<string, Property[]> = new Map([
  [saddleFittingName, [type, connectingDiameter, outgoingHeight, outgoingWidth]],
]);

export const ductRectangularRoundFittingsCategories: Map<string, Property[]> = new Map([
  [elbowFittingName, [type, incomingHeight, incomingWidth, outgoingDiameter]],
  [saddleFittingName, [type, branchDiameter2]],
  [reducerFittingName, [type, incomingHeight, incomingWidth, outgoingDiameter]],
  [teeFittingName, [type, incomingOutgoingHeight, incomingOutgoingWidth, branchDiameter3]],
]);

// we use hardcoded map between fitting and stabiCategory to filter by shape (stabi category contains in name the shape)
// till the shpae will be set correct in topaz
export const ductRoundStabiCategories: Map<string, string> = new Map([
  [ductRoundName, 'FLOWPATH'],
  [ductName, 'FLOWPATH'],
  [elbowFittingName, 'BEND'],
  [reducerFittingName, 'REDUCER'],
  [teeFittingName, 'TEE'],
  [saddleFittingName, 'SADDLEROUNDROUND'],
  [couplingFittingName, 'COUPLING'],
  [capFittingName, 'ENDPIECE'],
]);

export const ductRectStabiCategories: Map<string, string> = new Map([
  [ductName, 'FLOWPATHRECT'],
  [elbowFittingName, 'BENDRECT'],
  [reducerFittingName, 'REDUCERRECT'],
  [teeFittingName, 'TEERECT'],
  [saddleFittingName, 'SADDLERECTRECT'],
  [couplingFittingName, 'COUPLINGRECT'],
  [capFittingName, 'ENDPIECERECT'],
]);

const ductRectRoundCommonStabiCategories: Map<string, string> = new Map([

  [reducerFittingName, 'REDUCERRECTROUND'],
  [saddleFittingName, 'SADDLERECTROUND'],
  [teeFittingName, 'TEERECTROUND'],
]);

export const ductRectRoundStabiCategories: Map<string, string> = new Map([
  ...ductRectRoundCommonStabiCategories,
  [elbowFittingName, 'BENDRECTROUND']
]);

export const ductRoundRectStabiCategories: Map<string, string> = new Map([['saddle', 'SADDLEROUNDRECT']]);

export const pipeRoundStabiCategories: Map<string, string> = new Map([
  [pipeName, 'FLOWPATH'],
  [elbowFittingName, 'BEND'],
  [unionFittingName, 'CONNECTION'],
  [couplingFittingName, 'COUPLING'],
  [crossFittingName, 'DOUBLETEE'],
  [capFittingName, 'ENDPIECE'],
  [reducerFittingName, 'REDUCER'],
  [saddleFittingName, 'SADDLEROUNDROUND'],
  [teeFittingName, 'TEE'],
]);

export const unspecifiedCategoriesMap: Map<string, Map<string, string>> = new Map([
  [RectangularShape, ductRectStabiCategories],
  [RectangularRoundShape, ductRectRoundCommonStabiCategories],
  [RoundRectangularShape, ductRoundRectStabiCategories],
  [RoundShape, ductRoundStabiCategories],
]);

export const shapesStabiCatgoeriesDucts: Map<string, Map<string, string>> = new Map([
  [RoundShape, ductRoundStabiCategories],
  [RectangularShape, ductRectStabiCategories],
  [RectangularRoundShape, ductRectRoundStabiCategories],
  [RoundRectangularShape, ductRoundRectStabiCategories],
]);

export const shapesStabiCatgoeriesPiping: Map<string, Map<string, string>> = new Map([
  [RoundShape, pipeRoundStabiCategories],
]);
export const shapesFittings: Map<string, Map<string, Property[]>> = new Map([
  [RoundShape, ductRoundFittingsCategories],
  [RectangularShape, ductRectFittingsCategories],
  [RectangularRoundShape, ductRectangularRoundFittingsCategories],
  [RoundRectangularShape, ductRoundRectangularFittingsCategories],
]);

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
