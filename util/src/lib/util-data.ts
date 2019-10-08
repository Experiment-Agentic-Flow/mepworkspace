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

/**
 *  categories map
 */
export const categories: Map<string, Property[]> = new Map([
  [
    'bend',
    [
      {
        propertyName: 'Type',
        translationKey: typeTranslateKey,
        searchMode: searchModeContains
      },
      {
        propertyName: 'Diameter1Description',
        translationKey: incomingDiameterTranslateKey,
        sortingPropertyName: 'Diameter1'
      },
      {
        propertyName: 'Diameter2Description',
        translationKey: outgoingDiameterTranslateKey,
        sortingPropertyName: 'Diameter2'
      }
    ]
  ],

  [
    'connection',
    [
      {
        propertyName: 'Type',
        translationKey: typeTranslateKey,
        searchMode: searchModeContains
      },
      {
        propertyName: 'Diameter1Description',
        translationKey: incomingDiameterTranslateKey,
        sortingPropertyName: 'Diameter1'
      },
      {
        propertyName: 'Diameter2Description',
        translationKey: outgoingDiameterTranslateKey,
        sortingPropertyName: 'Diameter2'
      }
    ]
  ],

  [
    'coupling',
    [
      {
        propertyName: 'Type',
        translationKey: typeTranslateKey,
        searchMode: searchModeContains
      },
      {
        propertyName: 'Diameter1Description',
        translationKey: incomingDiameterTranslateKey,
        sortingPropertyName: 'Diameter1'
      },
      {
        propertyName: 'Diameter2Description',
        translationKey: outgoingDiameterTranslateKey,
        sortingPropertyName: 'Diameter2'
      }
    ]
  ],
  [
    'doubleTee',
    [
      {
        propertyName: 'Type',
        translationKey: typeTranslateKey,
        searchMode: searchModeContains
      },
      {
        propertyName: 'Diameter1Description',
        translationKey: incomingDiameterTranslateKey,
        sortingPropertyName: 'Diameter1'
      },
      {
        propertyName: 'Diameter2Description',
        translationKey: outgoingDiameterTranslateKey,
        sortingPropertyName: 'Diameter2'
      },
      {
        propertyName: 'Diameter3Description',
        translationKey: branchTranslateKey,
        sortingPropertyName: 'Diameter3'
      },
      {
        propertyName: 'Diameter4Description',
        translationKey: secondBranchTranslateKey,
        sortingPropertyName: 'Diameter4'
      }
    ]
  ],
  [
    'endPiece',
    [
      {
        propertyName: 'Type',
        translationKey: typeTranslateKey,
        searchMode: searchModeContains
      },
      {
        propertyName: 'Diameter1Description',
        translationKey: diameterTranslateKey,
        sortingPropertyName: 'Diameter1'
      }
    ]
  ],
  [
    'reducer',
    [
      {
        propertyName: 'Type',
        translationKey: typeTranslateKey,
        searchMode: searchModeContains
      },
      {
        propertyName: 'Diameter1Description',
        translationKey: incomingDiameterTranslateKey,
        sortingPropertyName: 'Diameter1'
      },
      {
        propertyName: 'Diameter2Description',
        translationKey: outgoingDiameterTranslateKey,
        sortingPropertyName: 'Diameter2'
      }
    ]
  ],
  [
    'saddleRoundRound',
    [
      {
        propertyName: 'Type',
        translationKey: typeTranslateKey,
        searchMode: searchModeContains
      },
      {
        propertyName: 'Diameter1Description',
        translationKey: diameterTranslateKey,
        sortingPropertyName: 'Diameter1'
      },
      {
        propertyName: 'Diameter2Description',
        translationKey: branchTranslateKey,
        sortingPropertyName: 'Diameter2'
      }
    ]
  ],
  [
    'tee',
    [
      {
        propertyName: 'Type',
        translationKey: typeTranslateKey,
        searchMode: searchModeContains
      },
      {
        propertyName: 'Diameter1Description',
        translationKey: incomingDiameterTranslateKey,
        sortingPropertyName: 'Diameter1'
      },
      {
        propertyName: 'Diameter2Description',
        translationKey: outgoingDiameterTranslateKey,
        sortingPropertyName: 'Diameter2'
      },
      {
        propertyName: 'Diameter3Description',
        translationKey: branchTranslateKey,
        sortingPropertyName: 'Diameter3'
      }
    ]
  ],
  [
    'xyz_bend_to_check_error',
    [
      {
        propertyName: 'Type',
        translationKey: typeTranslateKey,
        searchMode: searchModeContains
      },
      {
        propertyName: 'Diameter1Description',
        translationKey: incomingDiameterTranslateKey,
        sortingPropertyName: 'Diameter1'
      },
      {
        propertyName: 'Diameter2Description',
        translationKey: outgoingDiameterTranslateKey,
        sortingPropertyName: 'Diameter2'
      }
    ]
  ]
]);

export const pipeCategories: Map<string, Property[]> = new Map([
  [
    'flowpath',
    [
      {
        propertyName: 'Type',
        translationKey: typeTranslateKey,
        searchMode: searchModeContains
      },
      {
        propertyName: 'Diameter1Description',
        translationKey: diameterTranslateKey,
        sortingPropertyName: 'Diameter1'
      }
    ]
  ]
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
