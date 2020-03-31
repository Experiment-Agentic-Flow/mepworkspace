/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { of, Subscription } from 'rxjs';
import {
  ProductLine,
  Manufacturer
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { keyCodes, eventType } from '@contentselectorworkspacenew/es/util';
import { AptrinsicService } from '@contentselectorworkspacenew/es/gainsight';

export class TreeViewComponentMocks {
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

  static get searchValueNoMatchOrFocusExpected() {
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

  static get storeData(): Manufacturer[] {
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
        ],
        categories: new Set([]),
        disabled: false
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
        ],
        categories: new Set([]),
        disabled: false
      },
      {
        id: '4',
        name: 'Copper',
        productLineList: [],
        categories: new Set([]),
        disabled: false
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
        ],
        categories: new Set([]),
        disabled: false
      }
    ];
  }

  static get divElement() {
    return 'div';
  }

  static get manufacturers(): Manufacturer[] {
    return [
      {
        id: 'manufacturer_1',
        name: 'ManufacturerMock_1',
        categories: new Set<string>(['bend', 'coupling']),
        disabled: false,
        productLineList: [
          { id: 'pls_1', manufacturerId: 'manufacturer_1', name: 'plsMock_1' },
          { id: 'pls_2', manufacturerId: 'manufacturer_1', name: 'plsMock_2' }
        ]
      },
      {
        id: 'manufacturer_2',
        name: 'ManufacturerMock_2',
        categories: new Set<string>(['bend', 'reducer']),
        disabled: false,
        productLineList: [
          { id: 'pls_3', manufacturerId: 'manufacturer_2', name: 'plsMock_3' }
        ]
      }
    ];
  }

  static get element() {
    return document.createElement(TreeViewComponentMocks.divElement) as Element;
  }

  static get collection(): HTMLCollectionOf<Element> {
    return {
      ...[
        {
          ...TreeViewComponentMocks.element,
          getElementsByClassName: () => {
            return {};
          }
        }
      ],
      item: () => {
        return TreeViewComponentMocks.element;
      },
      namedItem: () => {
        return TreeViewComponentMocks.element;
      }
    };
  }

  static get itemWithoutSelection() {
    return {
      selectedItem: TreeViewComponentMocks.manufacturers[0].productLineList[0],
      isSelection: false
    };
  }

  static get itemWithSelection() {
    return {
      selectedItem: TreeViewComponentMocks.manufacturers[0].productLineList[0],
      isSelection: true
    };
  }

  static get itemWithUndefinedSelectedItem() {
    return { selectedItem: undefined, isSelection: false };
  }

  static get noItemSelected() {
    return {
      event: {
        itemData: TreeViewComponentMocks.manufacturers[0].productLineList[0],
        itemElement: TreeViewComponentMocks.element
      },
      selectedItem: undefined,
      selectedItemId: ''
    };
  }

  static get noItemSelectedExpected() {
    return {
      classListAddCalls: 0,
      selectedItem: undefined,
      selectedItemId: '',
      isSelection: true
    };
  }

  static get itemSelected() {
    return {
      event: {
        itemData: TreeViewComponentMocks.manufacturers[0].productLineList[0],
        itemElement: TreeViewComponentMocks.element
      },
      selectedItem: {
        itemData: TreeViewComponentMocks.manufacturers[0].productLineList[0],
        itemElement: TreeViewComponentMocks.element
      },
      selectedItemId: ''
    };
  }

  static get itemSelectedExpected() {
    return {
      classListAddCalls: 1,
      selectedItem: {
        itemData: TreeViewComponentMocks.manufacturers[0].productLineList[0],
        itemElement: TreeViewComponentMocks.element
      },
      selectedItemId: '',
      isSelection: false
    };
  }

  static get itemSelectedById() {
    return {
      event: {
        itemData: TreeViewComponentMocks.manufacturers[0].productLineList[0],
        itemElement: TreeViewComponentMocks.element
      },
      selectedItem: undefined,
      selectedItemId:
        TreeViewComponentMocks.manufacturers[0].productLineList[0].id
    };
  }

  static get itemSelectedByIdExpected() {
    return {
      classListAddCalls: 1,
      selectedItem: {
        itemData: TreeViewComponentMocks.manufacturers[0].productLineList[0],
        itemElement: TreeViewComponentMocks.element
      },
      selectedItemId:
        TreeViewComponentMocks.manufacturers[0].productLineList[0].id,
      isSelection: false
    };
  }

  static get clickOnManufacturer() {
    return {
      event: {
        node: { expanded: false, key: TreeViewComponentMocks.element.id },
        component: { expandItem: () => {}, collapseItem: () => {} },
        itemData: TreeViewComponentMocks.manufacturers[0],
        event: { type: eventType.DxClick },
        itemElement: undefined
      },
      selectedItem: {
        itemData: TreeViewComponentMocks.manufacturers[0].productLineList[1],
        itemElement: TreeViewComponentMocks.element
      }
    };
  }

  static get clickOnManufacturerExpected() {
    return {
      addCssCalls: 0,
      removeCssCalls: 1,
      deselectCalls: 0,
      isSelection: false,
      selection: {
        itemData: TreeViewComponentMocks.manufacturers[0].productLineList[1],
        itemElement: TreeViewComponentMocks.element
      }
    };
  }

  static get clickOnManufacturerNoHTMLElement() {
    return {
      event: {
        node: { expanded: false, key: TreeViewComponentMocks.element.id },
        component: { expandItem: () => {}, collapseItem: () => {} },
        itemData: TreeViewComponentMocks.manufacturers[0],
        event: { type: eventType.DxClick },
        itemElement: TreeViewComponentMocks.element
      },
      selectedItem: {
        itemData: TreeViewComponentMocks.manufacturers[0].productLineList[1],
        itemElement: TreeViewComponentMocks.element
      }
    };
  }

  static get clickOnManufacturerNoHTMLElementExpected() {
    return {
      addCssCalls: 0,
      removeCssCalls: 0,
      deselectCalls: 0,
      isSelection: false,
      selection: {
        itemData: TreeViewComponentMocks.manufacturers[0].productLineList[1],
        itemElement: TreeViewComponentMocks.element
      }
    };
  }

  static get enterSelectManufacturer() {
    return {
      event: {
        node: { expanded: true, key: TreeViewComponentMocks.element.id },
        component: { expandItem: () => {}, collapseItem: () => {} },
        itemData: TreeViewComponentMocks.manufacturers[0],
        event: { type: 'enter' },
        itemElement: TreeViewComponentMocks.element
      },
      selectedItem: {
        itemData: TreeViewComponentMocks.manufacturers[0].productLineList[1],
        itemElement: TreeViewComponentMocks.element
      }
    };
  }

  static get enterSelectManufacturerExpected() {
    return {
      addCssCalls: 0,
      removeCssCalls: 0,
      isSelection: false,
      deselectCalls: 0,
      selection: {
        itemData: TreeViewComponentMocks.manufacturers[0].productLineList[1],
        itemElement: TreeViewComponentMocks.element
      }
    };
  }

  static get selectProductLineWithNoPreviousSelectedItem() {
    return {
      event: {
        node: { expanded: true, key: TreeViewComponentMocks.element.id },
        component: { expandItem: () => {}, collapseItem: () => {} },
        itemData: TreeViewComponentMocks.manufacturers[0].productLineList[0],
        event: { type: eventType.DxClick },
        itemElement: TreeViewComponentMocks.element
      },
      selectedItem: undefined
    };
  }

  static get selectProductLineWithNoPreviousSelectedItemExpected() {
    return {
      addCssCalls: 0,
      removeCssCalls: 0,
      isSelection: true,
      deselectCalls: 0,
      selection: {
        node: { expanded: true, key: TreeViewComponentMocks.element.id },
        component: { expandItem: () => {}, collapseItem: () => {} },
        itemData: TreeViewComponentMocks.manufacturers[0].productLineList[0],
        event: { type: eventType.DxClick },
        itemElement: TreeViewComponentMocks.element
      }
    };
  }

  static get selectProductLineWithPreviousSelectedItem() {
    return {
      event: {
        node: {
          expanded: true,
          key: TreeViewComponentMocks.manufacturers[0].productLineList[0]
        },
        component: { expandItem: () => {}, collapseItem: () => {} },
        itemData: TreeViewComponentMocks.manufacturers[0].productLineList[0],
        event: { type: eventType.DxClick },
        itemElement: TreeViewComponentMocks.element
      },
      selectedItem: {
        node: {
          expanded: true,
          key: TreeViewComponentMocks.manufacturers[0].productLineList[1]
        },
        component: { expandItem: () => {}, collapseItem: () => {} },
        itemData: TreeViewComponentMocks.manufacturers[0].productLineList[1],
        event: { type: eventType.DxClick },
        itemElement: TreeViewComponentMocks.element
      }
    };
  }

  static get selectProductLineWithPreviousSelectedItemExpected() {
    return {
      addCssCalls: 0,
      removeCssCalls: 0,
      isSelection: true,
      deselectCalls: 1,
      selection: {
        node: {
          expanded: true,
          key: TreeViewComponentMocks.manufacturers[0].productLineList[0]
        },
        component: { expandItem: () => {}, collapseItem: () => {} },
        itemData: TreeViewComponentMocks.manufacturers[0].productLineList[0],
        event: { type: eventType.DxClick },
        itemElement: TreeViewComponentMocks.element
      }
    };
  }

  static get deselectEvent() {
    return {
      event: {
        node: {
          expanded: true,
          key: TreeViewComponentMocks.manufacturers[0].productLineList[0]
        },
        component: { expandItem: () => {}, collapseItem: () => {} },
        itemData: TreeViewComponentMocks.manufacturers[0].productLineList[0],
        event: { type: eventType.DxClick },
        itemElement: TreeViewComponentMocks.element
      },
      selectedItem: {
        node: {
          expanded: true,
          key: TreeViewComponentMocks.manufacturers[0].productLineList[0]
        },
        component: { expandItem: () => {}, collapseItem: () => {} },
        itemData: TreeViewComponentMocks.manufacturers[0].productLineList[0],
        event: { type: eventType.DxClick },
        itemElement: TreeViewComponentMocks.element
      }
    };
  }

  static get deselectEventExpected() {
    return {
      addCssCalls: 0,
      removeCssCalls: 0,
      isSelection: false,
      deselectCalls: 1,
      selection: undefined
    };
  }

  static get deselectionWithEventAndWithoutParent() {
    return [
      {
        event: {
          itemElement: document.createElement(
            TreeViewComponentMocks.divElement
          ) as Element
        },
        selectedItem: undefined,
        eventParent: undefined,
        selectedItemParent: undefined
      }
    ];
  }

  static get deselectionWithEventAndParent() {
    return [
      {
        event: {
          itemElement: document.createElement(
            TreeViewComponentMocks.divElement
          ) as Element
        },
        selectedItem: undefined,
        eventParent: document.createElement(
          TreeViewComponentMocks.divElement
        ) as Element,
        selectedItemParent: undefined
      }
    ];
  }

  static get deselectionWithoutEventAndWithParent() {
    return [
      {
        event: undefined,
        selectedItem: {
          itemElement: document.createElement(
            TreeViewComponentMocks.divElement
          ) as Element
        },
        eventParent: undefined,
        selectedItemParent: document.createElement(
          TreeViewComponentMocks.divElement
        ) as Element
      }
    ];
  }

  static get deselectionWithoutEventAndWithoutParent() {
    return [
      {
        event: undefined,
        selectedItem: {
          itemElement: document.createElement(
            TreeViewComponentMocks.divElement
          ) as Element
        },
        eventParent: undefined,
        selectedItemParent: undefined
      }
    ];
  }

  static get deselectionWithNoEventAndNoSelectedItem() {
    return [
      {
        event: undefined,
        selectedItem: undefined,
        eventParent: undefined,
        selectedItemParent: undefined
      }
    ];
  }

  static get treeViewFocusStateEnabledItems() {
    return [1, 2, 3, 4];
  }

  static get treeViewFocusStateDisabledItems() {
    return [];
  }

  static elementMock = document.createElement(
    TreeViewComponentMocks.divElement
  ) as Element;

  static get getCollectionMock() {
    return {
      ...[
        {
          ...TreeViewComponentMocks.elementMock,
          getElementsByClassName: () => {
            return {};
          }
        }
      ],
      item: () => {
        return TreeViewComponentMocks.elementMock;
      },
      namedItem: () => {
        return TreeViewComponentMocks.elementMock;
      },
      length: 1
    };
  }

  static get selectGenericManufacturer() {
    return {
      itemData: {
        name: AptrinsicService.genericManufacturer
      }
    };
  }

  static get selectNonGenericManufacturer() {
    return {
      itemData: {
        name: 'TestManufacturer'
      }
    };
  }

  static get genericManufacturerEvent() {
    return AptrinsicService.selectGenericManufacturer;
  }

  static get nongenericManufacturerEvent() {
    return AptrinsicService.selectManufacturer;
  }

  static get nongenericManufacturerParameters() {
    return {
      [AptrinsicService.newManufacturer]: this.selectNonGenericManufacturer
        .itemData.name
    };
  }
}
