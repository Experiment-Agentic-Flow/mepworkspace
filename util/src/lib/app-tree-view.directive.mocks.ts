/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { eventType } from './util-data';

export class AppTreeViewDirectiveMocks {

    static get divElement() {
        return 'div';
    }

    static get manufacturers() {
        return [
            {
                id: 'manufacturer_1',
                name: 'ManufacturerMock_1',
                productLineList: [
                    { id: 'pls_1', manufacturerId: 'manufacturer_1', name: 'plsMock_1' },
                    { id: 'pls_2', manufacturerId: 'manufacturer_1', name: 'plsMock_2' }
                ]
            },
            {
                id: 'manufacturer_2',
                name: 'ManufacturerMock_2',
                productLineList: [
                    { id: 'pls_3', manufacturerId: 'manufacturer_2', name: 'plsMock_3' }
                ]
            }
        ];
    }

    static get element() {
        return document.createElement(AppTreeViewDirectiveMocks.divElement) as Element;
    }

    static get collection(): HTMLCollectionOf<Element> {
        return {
            ...[
                {
                    ...AppTreeViewDirectiveMocks.element,
                    getElementsByClassName: () => {
                        return {};
                    }
                }
            ],
            item: () => {
                return AppTreeViewDirectiveMocks.element;
            },
            namedItem: () => {
                return AppTreeViewDirectiveMocks.element;
            }
        };
    }

    static get itemWithoutSelection() {
        return {
            selectedItem: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[0],
            isSelection: false
        };
    }

    static get itemWithSelection() {
        return {
            selectedItem: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[0],
            isSelection: true
        };
    }

    static get itemWithUndefinedSelectedItem() {
        return { selectedItem: undefined, isSelection: false };
    }

    static get noItemSelected() {
        return {
            event: {
                itemData: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[0],
                itemElement: AppTreeViewDirectiveMocks.element
            },
            selectedItem: undefined,
            selectedItemId: undefined
        };
    }

    static get noItemSelectedExpected() {
        return {
            classListAddCalls: 0,
            selectedItem: undefined,
            selectedItemId: undefined,
            isSelection: true
        };
    }

    static get itemSelected() {
        return {
            event: {
                itemData: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[0],
                itemElement: AppTreeViewDirectiveMocks.element
            },
            selectedItem: {
                itemData: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[0],
                itemElement: AppTreeViewDirectiveMocks.element
            },
            selectedItemId: undefined
        };
    }

    static get itemSelectedExpected() {
        return {
            classListAddCalls: 1,
            selectedItem: {
                itemData: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[0],
                itemElement: AppTreeViewDirectiveMocks.element
            },
            selectedItemId: undefined,
            isSelection: false
        };
    }

    static get itemSelectedById() {
        return {
            event: {
                itemData: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[0],
                itemElement: AppTreeViewDirectiveMocks.element
            },
            selectedItem: undefined,
            selectedItemId: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[0].id
        };
    }

    static get itemSelectedByIdExpected() {
        return {
            classListAddCalls: 1,
            selectedItem: {
                itemData: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[0],
                itemElement: AppTreeViewDirectiveMocks.element
            },
            selectedItemId: undefined,
            isSelection: false
        };
    }

    static get clickOnManufacturer() {
        return {
            event: {
                node: { expanded: false, key: AppTreeViewDirectiveMocks.element.id },
                component: { expandItem: () => { }, collapseItem: () => { } },
                itemData: AppTreeViewDirectiveMocks.manufacturers[0],
                event: { type: eventType.DxClick },
                itemElement: AppTreeViewDirectiveMocks.element
            },
            selectedItem: {
                itemData: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[1],
                itemElement: AppTreeViewDirectiveMocks.element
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
                itemData: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[1],
                itemElement: AppTreeViewDirectiveMocks.element
            }
        };
    }

    static get enterSelectManufacturer() {
        return {
            event: {
                node: { expanded: true, key: AppTreeViewDirectiveMocks.element.id },
                component: { expandItem: () => { }, collapseItem: () => { } },
                itemData: AppTreeViewDirectiveMocks.manufacturers[0],
                event: { type: 'enter' },
                itemElement: AppTreeViewDirectiveMocks.element
            },
            selectedItem: {
                itemData: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[1],
                itemElement: AppTreeViewDirectiveMocks.element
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
                itemData: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[1],
                itemElement: AppTreeViewDirectiveMocks.element
            }
        };
    }

    static get selectProductLineWithNoPreviousSelectedItem() {
        return {
            event: {
                node: { expanded: true, key: AppTreeViewDirectiveMocks.element.id },
                component: { expandItem: () => { }, collapseItem: () => { } },
                itemData: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[0],
                event: { type: eventType.DxClick },
                itemElement: AppTreeViewDirectiveMocks.element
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
                node: { expanded: true, key: AppTreeViewDirectiveMocks.element.id },
                component: { expandItem: () => { }, collapseItem: () => { } },
                itemData: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[0],
                event: { type: eventType.DxClick },
                itemElement: AppTreeViewDirectiveMocks.element
            }
        };
    }

    static get selectProductLineWithPreviousSelectedItem() {
        return {
            event: {
                node: {
                    expanded: true,
                    key: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[0]
                },
                component: { expandItem: () => { }, collapseItem: () => { } },
                itemData: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[0],
                event: { type: eventType.DxClick },
                itemElement: AppTreeViewDirectiveMocks.element
            },
            selectedItem: {
                node: {
                    expanded: true,
                    key: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[1]
                },
                component: { expandItem: () => { }, collapseItem: () => { } },
                itemData: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[1],
                event: { type: eventType.DxClick },
                itemElement: AppTreeViewDirectiveMocks.element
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
                    key: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[0]
                },
                component: { expandItem: () => { }, collapseItem: () => { } },
                itemData: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[0],
                event: { type: eventType.DxClick },
                itemElement: AppTreeViewDirectiveMocks.element
            }
        };
    }

    static get deselectEvent() {
        return {
            event: {
                node: {
                    expanded: true,
                    key: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[0]
                },
                component: { expandItem: () => { }, collapseItem: () => { } },
                itemData: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[0],
                event: { type: eventType.DxClick },
                itemElement: AppTreeViewDirectiveMocks.element
            },
            selectedItem: {
                node: {
                    expanded: true,
                    key: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[0]
                },
                component: { expandItem: () => { }, collapseItem: () => { } },
                itemData: AppTreeViewDirectiveMocks.manufacturers[0].productLineList[0],
                event: { type: eventType.DxClick },
                itemElement: AppTreeViewDirectiveMocks.element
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

    static get noTreeView() {
        return {
            event: {
                event: { type: eventType.DxClick }
            },
            selectedItem: undefined,
            noTreeView: true
        };
    }

    static get noTreeViewExpected() {
        return {
            addCssCalls: 0,
            removeCssCalls: 0,
            isSelection: false,
            deselectCalls: 0,
            selection: undefined
        };
    }

    static get deselectionWithEventAndWithoutParent() {
        return [
            {
                event: { itemElement: document.createElement(AppTreeViewDirectiveMocks.divElement) as Element },
                selectedItem: undefined,
                eventParent: undefined,
                selectedItemParent: undefined
            }
        ];
    }

    static get deselectionWithEventAndParent() {
        return [
            {
                event: { itemElement: document.createElement(AppTreeViewDirectiveMocks.divElement) as Element },
                selectedItem: undefined,
                eventParent: document.createElement(AppTreeViewDirectiveMocks.divElement) as Element,
                selectedItemParent: undefined
            }
        ];
    }

    static get deselectionWithoutEventAndWithParent() {
        return [
            {
                event: undefined,
                selectedItem: {
                    itemElement: document.createElement(AppTreeViewDirectiveMocks.divElement) as Element
                },
                eventParent: undefined,
                selectedItemParent: document.createElement(AppTreeViewDirectiveMocks.divElement) as Element
            }
        ];
    }

    static get deselectionWithoutEventAndWithoutParent() {
        return [
            {
                event: undefined,
                selectedItem: {
                    itemElement: document.createElement(AppTreeViewDirectiveMocks.divElement) as Element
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
}
