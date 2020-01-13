/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { of, Subscription } from 'rxjs';
import {
  ProductLine,
  Manufacturer
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { keyCodes } from '@contentselectorworkspacenew/es/util';

export class TreeViewComponentMocks {
  static treeViewDirectiveMock = {
    treeView: {
      instance: {
        expandAll() {}
      }
    },
    selectLast() {},
    selectedItemId: 0,
    deselectElement() {}
  };

  static get store() {
    return {
      pipe() {
        return of({
          manufacturers: []
        });
      },
      dispatch() {} 
    };
  }

  static get productLine() {
    return {
      id: 'test',
      manufacturerId: '1',
      name: 'TestProduct'
    };
  }

  static get filterItem() {
    return {
      id: 'testItem',
      name: 'Test Item'
    };
  }

  static get emptyProductLine(): ProductLine {
    return {
      id: '',
      manufacturerId: '',
      name: ''
    };
  }

  static get deselectItem() {
    return {
      searchValue: '',
      selectedProductLine: TreeViewComponentMocks.emptyProductLine,
      callTimes: 1
    };
  }

  static get clickOnManufacturerItem() {
    return {
      searchValue: 'test',
      selectedProductLine: TreeViewComponentMocks.productLine,
      callTimes: 0
    };
  }

  static get selectItem() {
    return {
      searchValue: '',
      selectedProductLine: { ...TreeViewComponentMocks.productLine, id: '2' },
      callTimes: 1
    };
  }

  static get noSearchValueNoFocus() {
    return {
      searchValue: '',
      manufacturers: [
        {
          ...TreeViewComponentMocks.filterItem,
          productLineList: [TreeViewComponentMocks.productLine]
        }
      ] as Manufacturer[],
      focusOut: false
    };
  }

  static get noSearchValueNoFocusExpected() {
    return {
      selectLastCall: 1,
      selectedId: TreeViewComponentMocks.productLine.id,
      selectItemCall: 1
    };
  }

  static get noSearchValueFocus() {
    return {
      searchValue: '',
      manufacturers: [
        {
          ...TreeViewComponentMocks.filterItem,
          productLineList: [TreeViewComponentMocks.productLine]
        }
      ],
      focusOut: true
    };
  }

  static get noSearchValueFocusExpected() {
    return {
      selectLastCall: 0,
      selectedId: undefined,
      selectItemCall: 0
    };
  }

  static get searchValueOneResult() {
    return {
      searchValue: 'test',
      manufacturers: [
        {
          ...TreeViewComponentMocks.filterItem,
          productLineList: [
            TreeViewComponentMocks.productLine,
            {
              ...TreeViewComponentMocks.productLine,
              id: '2',
              name: 'mock',
              tags: 'mock'
            }
          ]
        }
      ],
      focusOut: false
    };
  }

  static get searchValueOneResultExpected() {
    return {
      selectLastCall: 0,
      selectedId: TreeViewComponentMocks.productLine.id,
      selectItemCall: 1
    };
  }

  static get searchValueNoMatch() {
    return {
      searchValue: 'noresults',
      manufacturers: [
        {
          ...TreeViewComponentMocks.filterItem,
          productLineList: [
            TreeViewComponentMocks.productLine,
            {
              ...TreeViewComponentMocks.productLine,
              id: '2',
              name: 'mock',
              tags: 'mock'
            }
          ]
        }
      ],
      focusOut: false
    };
  }

  static get searchValueNoMatchExpected() {
    return {
      selectLastCall: 0,
      selectedId: undefined,
      selectItemCall: 0
    };
  }

  static get upArrowKeyPressed() {
    return {
      event: { keyCode: keyCodes.ArrowUp },
      element: { nextElementSibling: { focus: () => {} } }
    };
  }

  static get downArrowKeyPressed() {
    return {
      event: { keyCode: keyCodes.ArrowDown },
      element: { nextElementSibling: { focus: () => {} } }
    };
  }

  static get anotherKeyPressed() {
    return {
      event: { keyCode: keyCodes.BackSpace },
      element: { nextElementSibling: { focus: () => {} } }
    };
  }

  static get newSubscriptions() {
    return {
      manufacturersSubscription: new Subscription(),
      loadingScreenSubscription: new Subscription()
    };
  }

  static get undefinedSubscriptions() {
    return {
      manufacturersSubscription: undefined,
      loadingScreenSubscription: undefined
    };
  }

  static get noGenericManufacturerInArray() {
    return [
      {
        ...TreeViewComponentMocks.filterItem,
        productLineList: [
          TreeViewComponentMocks.productLine,
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'mock',
            tags: 'mock'
          }
        ]
      },
      {
        id: '2',
        name: 'manufacturerMock',
        productLineList: [
          TreeViewComponentMocks.productLine,
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'mock',
            tags: 'mock'
          }
        ]
      }
    ];
  }

  static get noGenericManufacturerInArrayExpected() {
    return [
      {
        id: '2',
        name: 'manufacturerMock',
        productLineList: [
          TreeViewComponentMocks.productLine,
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'mock',
            tags: 'mock'
          }
        ]
      },
      {
        ...TreeViewComponentMocks.filterItem,
        productLineList: [
          TreeViewComponentMocks.productLine,
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'mock',
            tags: 'mock'
          }
        ]
      }
    ];
  }

  static get genericManufacturerInSortedArray() {
    return [
      {
        id: '2',
        name: 'Unspecified',
        productLineList: [
          TreeViewComponentMocks.productLine,
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'mock',
            tags: 'mock'
          }
        ]
      },
      {
        id: '4',
        name: 'Copper',
        productLineList: [
          TreeViewComponentMocks.productLine,
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'mock',
            tags: 'mock'
          }
        ]
      },
      {
        ...TreeViewComponentMocks.filterItem,
        productLineList: [
          TreeViewComponentMocks.productLine,
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'mock',
            tags: 'mock'
          }
        ]
      }
    ];
  }

  static get genericManufacturerInSortedArrayExpected() {
    return [
      {
        id: '2',
        name: 'Generic',
        productLineList: [
          TreeViewComponentMocks.productLine,
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'mock',
            tags: 'mock'
          }
        ]
      },
      {
        id: '4',
        name: 'Copper',
        productLineList: [
          TreeViewComponentMocks.productLine,
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'mock',
            tags: 'mock'
          }
        ]
      },
      {
        ...TreeViewComponentMocks.filterItem,
        productLineList: [
          TreeViewComponentMocks.productLine,
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'mock',
            tags: 'mock'
          }
        ]
      }
    ];
  }

  static get genericManufacturerInArrayLowerCase() {
    return [
      {
        id: '3',
        name: 'AnotherMock',
        productLineList: [
          TreeViewComponentMocks.productLine,
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'mock',
            tags: 'mock'
          }
        ]
      },
      {
        id: '2',
        name: 'unspecified',
        productLineList: [
          TreeViewComponentMocks.productLine,
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'mock',
            tags: 'mock'
          }
        ]
      },
      {
        id: '4',
        name: 'AnotherMock',
        productLineList: [
          TreeViewComponentMocks.productLine,
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'mock',
            tags: 'mock'
          }
        ]
      },
      {
        ...TreeViewComponentMocks.filterItem,
        productLineList: [
          TreeViewComponentMocks.productLine,
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'mock',
            tags: 'mock'
          }
        ]
      }
    ];
  }

  static get genericManufacturerInArray() {
    return [
      {
        id: '3',
        name: 'AnotherMock',
        productLineList: [
          TreeViewComponentMocks.productLine,
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'mock',
            tags: 'mock'
          }
        ]
      },
      {
        id: '2',
        name: 'Unspecified',
        productLineList: [
          TreeViewComponentMocks.productLine,
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'mock',
            tags: 'mock'
          }
        ]
      },
      {
        id: '4',
        name: 'AnotherMock',
        productLineList: [
          TreeViewComponentMocks.productLine,
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'mock',
            tags: 'mock'
          }
        ]
      },
      {
        ...TreeViewComponentMocks.filterItem,
        productLineList: [
          TreeViewComponentMocks.productLine,
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'mock',
            tags: 'mock'
          }
        ]
      }
    ];
  }

  static get genericManufacturerInArrayExpected() {
    return [
      {
        id: '2',
        name: 'Generic',
        productLineList: [
          TreeViewComponentMocks.productLine,
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'mock',
            tags: 'mock'
          }
        ]
      },
      {
        id: '3',
        name: 'AnotherMock',
        productLineList: [
          TreeViewComponentMocks.productLine,
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'mock',
            tags: 'mock'
          }
        ]
      },
      {
        id: '4',
        name: 'AnotherMock',
        productLineList: [
          TreeViewComponentMocks.productLine,
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'mock',
            tags: 'mock'
          }
        ]
      },
      {
        ...TreeViewComponentMocks.filterItem,
        productLineList: [
          TreeViewComponentMocks.productLine,
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'mock',
            tags: 'mock'
          }
        ]
      }
    ];
  }

  static get storeData() {
    return [
      {
        id: '3',
        name: 'AnotherMock',
        productLineList: [
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'mock',
            tags: 'mock'
          },
          TreeViewComponentMocks.productLine
        ]
      },
      {
        id: '2',
        name: 'Unspecified',
        productLineList: [
          TreeViewComponentMocks.productLine,
          {
            manufacturerId: '423',
            id: '2',
            name: 'procuctLineMock',
            tags: 'mock'
          },
          {
            manufacturerId: '4234',
            id: '243',
            name: 'anotherMock',
            tags: 'mock'
          },
          {
            manufacturerId: '4234',
            id: '2321',
            name: 'anotherMock',
            tags: 'mock'
          }
        ]
      },
      {
        id: '4',
        name: 'Copper',
        productLineList: []
      },
      {
        ...TreeViewComponentMocks.filterItem,
        productLineList: [
          {
            ...TreeViewComponentMocks.productLine,
            id: '2',
            name: 'anotherMock',
            tags: 'mock'
          }
        ]
      }
    ];
  }
}
