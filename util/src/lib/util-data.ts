/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  FilterItem,
  Property
} from '@contentselectorworkspacenew/shared/data-access-msds';

/**
 *  read data for components consts
 */
export const readId = 'id';
export const readAttributeSets = 'attributeSets';
export const readCatalogArticle = 'catalogArticle';
export const readData = 'data';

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

/**
 *  translation keys are needed in categoriesMap
 */
export const incomingDiameterTranslateKey = 'incomingDiameter';
export const outgoingDiameterTranslateKey = 'outgoingDiameter';
export const diameterTranslateKey = 'diameter';
export const typeTranslateKey = 'type';
export const branchTranslateKey = 'branchDiameter';
export const secondBranchTranslateKey = 'secondBranchDiameter';
export const pressureStageTranslateKey = 'pressureStage';
export const searchModeContains = 'contains';

const type = {
  propertyName: 'type',
  translationKey: typeTranslateKey,
  searchMode: searchModeContains
};

const incomingDiameter = {
  propertyName: 'diameter1Description',
  translationKey: incomingDiameterTranslateKey,
  sortingPropertyName: 'diameter1'
};

const diameter = {
  propertyName: 'diameter1Description',
  translationKey: diameterTranslateKey,
  sortingPropertyName: 'diameter1'
};

const nominalDiameter = {
  propertyName: 'diameter1Description',
  translationKey: diameterTranslateKey,
  sortingPropertyName: 'diameter1',
  flexiblePropertyName: 'diameter1Nominal'
};

const branchDiameter2 = {
  propertyName: 'diameter2Description',
  translationKey: branchTranslateKey,
  sortingPropertyName: 'diameter2'
};

const outgoingDiameter = {
  propertyName: 'diameter2Description',
  translationKey: outgoingDiameterTranslateKey,
  sortingPropertyName: 'diameter2'
};

const branchDiameter3 = {
  propertyName: 'diameter3Description',
  translationKey: branchTranslateKey,
  sortingPropertyName: 'diameter3'
};

const secondBranchDiameter = {
  propertyName: 'diameter4Description',
  translationKey: secondBranchTranslateKey,
  sortingPropertyName: 'diameter4'
};

/**
 *  categories map
 */
export const categories: Map<string, Property[]> = new Map([
  ['bend', [type, incomingDiameter, outgoingDiameter]],

  ['connection', [type, incomingDiameter, outgoingDiameter]],

  ['coupling', [type, incomingDiameter, outgoingDiameter]],
  [
    'doubletee',
    [
      type,
      incomingDiameter,
      outgoingDiameter,
      branchDiameter3,
      secondBranchDiameter
    ]
  ],
  ['endpiece', [type, diameter]],
  ['reducer', [type, incomingDiameter, outgoingDiameter]],
  ['saddleroundround', [type, diameter, branchDiameter2]],
  ['tee', [type, incomingDiameter, outgoingDiameter, branchDiameter3]]
]);

export const pipeCategories: Map<string, Property[]> = new Map([
  ['flowpath', [type, nominalDiameter]]
]);

/**
 * discipline list
 */
export const disciplines: FilterItem[] = [
  {
    id: 'Piping',
    name: 'Piping'
  }
];

/**
 * scss classes
 */
export const redMarginDropdown = 'red-margins';
export const dropdownContent =
  '.dx-dropdownlist-popup-wrapper.dx-popup-wrapper .dx-overlay-content';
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
  Delete: 46
};
export const keyEvent = {
  KeyUp: 'keyup'
};
export const eventType = {
  DxClick: 'dxclick'
};
