/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { SelectableItem, MeasureUnit } from '@contentselectorworkspacenew/es/util';
import { Property } from 'libs/shared/data-access-msds/src/lib/models/property';
import { of } from 'rxjs';

export class PropertiesTableComponentMocks {

    static propertiesMock: Property[] = [
        { propertyName: 'Type' },
        { propertyName: 'Diameter1' },
        { propertyName: 'Diameter2' }
    ];
    static itemMock: SelectableItem = {
        displayValue: 'DN 10',
        value: 'DN10',
        measureUnit: MeasureUnit.DN,
        disabled: false,
        softSelected: false
    };

    static emptyString = '';
    static noProductLineSelectedMessage = 'noProductLineSelected';
    static noResultMessage = 'noResults';
    static noDataToDisplayMesssage = 'noDataToDisplay';

    static mockGetManufacturersAndProductLines = jasmine.createSpyObj(
        'DataAccessMsdsService',
        ['getManufacturersAndProductLines']
    );

    static storeMock = {
        pipe() {
            return of({
                selectablePropertiesHeader: [],
                selectablePropertiesContent: [],
                components: []
            });
        },
        dispatch() { }
    };

    static divMock = document.createElement('div') as HTMLElement;
    static collectionMock: HTMLCollectionOf<Element> = {
        ...[
            {
                ...PropertiesTableComponentMocks.divMock,
                getElementsByClassName: () => {
                    return {
                        item: index => {
                            return PropertiesTableComponentMocks.divMock;
                        }
                    };
                }
            }
        ],
        item: () => {
            return PropertiesTableComponentMocks.divMock;
        },
        namedItem: () => {
            return PropertiesTableComponentMocks.divMock;
        }
    };

    //////////////////////////////////////////

    static selectableProps = { ['Type']: ['TypeTest1', 'TypeTest2'] };



    static oneSelectionItems = [
        {
            displayValue: 'DN 10',
            value: 'DN10',
            measureUnit: MeasureUnit.DN
        }
    ];




    static multipleSelectionItems = [
        {
            displayValue: 'DN 10',
            value: 'DN10',
            measureUnit: MeasureUnit.DN
        },
        {
            displayValue: 'DN 11',
            value: 'DN11',
            measureUnit: MeasureUnit.DN
        }
    ];


    static hasTwoItemsLeft = [
        {
            displayValue: 'DN 10',
            value: 'DN10',
            measureUnit: MeasureUnit.DN
        },
        {
            displayValue: 'DN 11',
            value: 'DN11',
            measureUnit: MeasureUnit.DN
        }
    ];

    static hasOneItemLeft = [
        {
            displayValue: 'DN 11',
            value: 'DN11',
            measureUnit: MeasureUnit.DN
        }
    ];


    static selectionRemoveValue = 'Flex Pipe'
    static selectionRemovedKeyUp = { event: { type: 'keyup' }, value: PropertiesTableComponentMocks.selectionRemoveValue };
    static selectionRemovedKeyDown = { event: { type: 'keydown' }, value: PropertiesTableComponentMocks.selectionRemoveValue };

    static selectionRemovedSelectedItems = [
        {
            property: 'Type',
            selectedValue: {
                value: 'Flex Pipe',
                searchValue: 'Flex Pipe',
                disabled: false,
                softSelected: false,
                measureUnit: MeasureUnit.none
            }
        }
    ];


    static keyDownEventElement = { nextElementSibling: { focus: () => { } } };
    static keyDownEventCode38 = {
        event: { keyCode: 38 },
        element: PropertiesTableComponentMocks.keyDownEventElement
    };
    static keyDownEventCode40 = {
        event: { keyCode: 40 },
        element: PropertiesTableComponentMocks.keyDownEventElement
    };
    static keyDownEventCodeUndefined = {
        event: { keyCode: undefined },
        element: PropertiesTableComponentMocks.keyDownEventElement
    };


    static selectDeselectNullItem = [null, 0, undefined, undefined, {}];
    static selectDeselectUndefinedItem = [{ value: undefined }, 0, undefined, undefined, {}];
    static selectDeselectMinusItem = [{ value: '-' }, 0, undefined, undefined, {}];
    static selectDeselectTestItem = [
        {
            value: 'Test',
            searchValue: 'Test',
            measureUnit: MeasureUnit.none,
            disabled: false,
            softSelected: false
        },
        1,
        'Test',
        'Type',
        ''
    ];

    static clearPreviousFiltersSelectableProperties = {
        Type: [
            {
                value: '12',
                displayValue: '12',
                measureUnit: MeasureUnit.none,
                disabled: true,
                softSelected: false
            },
            {
                value: '14',
                displayValue: '14',
                measureUnit: MeasureUnit.none,
                disabled: false,
                softSelected: true
            }
        ],
        Diameter: [
            {
                value: '12',
                displayValue: '12',
                measureUnit: MeasureUnit.none,
                disabled: false,
                softSelected: false
            },
            {
                value: '16',
                displayValue: '16',
                measureUnit: MeasureUnit.none,
                disabled: true,
                softSelected: false
            }
        ]
    };


    static updateSelectedValue12 = {
        value: '12',
        displayValue: '12',
        disabled: false,
        softSelected: false,
        measureUnit: MeasureUnit.DN
    };
    static updateSelectedValue16 = {
        value: '16',
        displayValue: '16',
        disabled: false,
        softSelected: false,
        measureUnit: MeasureUnit.DN
    };
    static updateSelectionSelectedItemsTypeDiameter1 = [
        {
            selectedValue: PropertiesTableComponentMocks.updateSelectedValue12,
            property: 'Type'
        },
        {
            selectedValue: PropertiesTableComponentMocks.updateSelectedValue12,
            property: 'Diameter1'
        }
    ];
    static updateSelectionExpectedSelectedItemsTypeDiameter1 = [
        {
            selectedValue: PropertiesTableComponentMocks.updateSelectedValue12,
            property: 'Type'
        }
    ];
    static updateSelectionSelectedItemsType = [
        {
            selectedValue: PropertiesTableComponentMocks.updateSelectedValue12,
            property: 'Type'
        }
    ];
    static updateSelectionExpectedSelectedItemsType = [
        {
            selectedValue: PropertiesTableComponentMocks.updateSelectedValue12,
            property: 'Type'
        },
        {
            selectedValue: PropertiesTableComponentMocks.updateSelectedValue12,
            property: 'Diameter1'
        }
    ];
    static updateSelectionSelectedItemsDiameter1 = [
        {
            selectedValue: PropertiesTableComponentMocks.updateSelectedValue16,
            property: 'Diameter1'
        }
    ];
    static updateSelectionExpectedSelectedItemsDiameter1 = [
        {
            selectedValue: PropertiesTableComponentMocks.updateSelectedValue12,
            property: 'Diameter1'
        }
    ];


    static makeSoftSelectionSelectablePropsTypeListForEmptyUnselectPropsList = [
        {
            displayValue: '12',
            value: '12',
            disabled: false,
            softSelected: false,
            measureUnit: MeasureUnit.none
        },
        {
            displayValue: '14',
            value: '14',
            disabled: false,
            softSelected: false,
            measureUnit: MeasureUnit.none
        },
        {
            displayValue: '14',
            value: '14',
            disabled: true,
            softSelected: false,
            measureUnit: MeasureUnit.none
        },
        {
            displayValue: '16',
            value: '16',
            disabled: false,
            softSelected: false,
            measureUnit: MeasureUnit.none
        }
    ];
    static makeSoftSelectionSelectablePropsDiameter1List = [
        {
            displayValue: '12',
            value: '12',
            disabled: false,
            softSelected: false,
            measureUnit: MeasureUnit.none
        },
        {
            displayValue: '14',
            value: '14',
            disabled: false,
            softSelected: false,
            measureUnit: MeasureUnit.none
        },
        {
            displayValue: '14',
            value: '14',
            disabled: false,
            softSelected: false,
            measureUnit: MeasureUnit.none
        },
        {
            displayValue: '16',
            value: '16',
            disabled: false,
            softSelected: false,
            measureUnit: MeasureUnit.none
        }
    ];
    static makeSoftSelectionSelectablePropsDiameter2List = [
        {
            displayValue: '12',
            value: '12',
            disabled: false,
            softSelected: false,
            measureUnit: MeasureUnit.none
        },
        {
            displayValue: '14',
            value: '14',
            disabled: false,
            softSelected: false,
            measureUnit: MeasureUnit.none
        },
        {
            displayValue: '14',
            value: '14',
            disabled: false,
            softSelected: false,
            measureUnit: MeasureUnit.none
        },
        {
            displayValue: '16',
            value: '16',
            disabled: false,
            softSelected: false,
            measureUnit: MeasureUnit.none
        }
    ];

    static makeSoftSelectionSelectablePropsTypeList = [
        {
            displayValue: '12',
            value: '12',
            disabled: true,
            softSelected: false,
            measureUnit: MeasureUnit.none
        },
        {
            displayValue: '14',
            value: '14',
            disabled: false,
            softSelected: false,
            measureUnit: MeasureUnit.none
        },
        {
            displayValue: '14',
            value: '14',
            disabled: true,
            softSelected: false,
            measureUnit: MeasureUnit.none
        },
        {
            displayValue: '16',
            value: '16',
            disabled: true,
            softSelected: false,
            measureUnit: MeasureUnit.none
        }
    ];
}