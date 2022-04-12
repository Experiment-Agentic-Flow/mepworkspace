/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { MeasureUnit } from '@hcworkspace/teklamep/elementselector/util';
import replace from 'lodash/replace';

export class PropertiesTableComponentMocks {
  private static readonly typeCrossDistributor = 'Cross Distributor F/F/F/F';
  private static readonly typeCross = 'Cross F/F/F/F';
  private static readonly valueBrassCoupling = 'Brass coupling';
  private static readonly valuePPSUCoupling = 'PPSU coupling';

  private static get diameterList() {
    return [
      this.generateDiameter({ value: '12' }),
      this.generateDiameter({ value: '14' }),
      this.generateDiameter({ value: '14' }),
      this.generateDiameter({ value: '16' }),
    ];
  }

  static get propertiesMock() {
    return [{ propertyName: 'Type' }, { propertyName: 'Diameter1' }, { propertyName: 'Diameter2' }];
  }

  static get itemMock() {
    return this.generateDNDiameter({ displayValue: 'DN 10' });
  }

  static get collectionMock(): HTMLCollectionOf<Element> {
    return {
      ...[
        {
          ...PropertiesTableComponentMocks.divMock,
          getElementsByClassName: () => ({
            item: () => PropertiesTableComponentMocks.divMock,
          }),
        },
      ],
      item: () => PropertiesTableComponentMocks.divMock,
      namedItem: () => PropertiesTableComponentMocks.divMock,
    };
  }

  static get selectableProps() {
    return { ['Type']: ['TypeTest1', 'TypeTest2'] };
  }

  static get keyUpEvent() {
    return { event: { type: 'keyup' }, value: 'Flex Pipe' };
  }

  static get keyDownEvent() {
    return { event: { type: 'keydown' }, value: 'Flex Pipe' };
  }

  static get selectableItem() {
    return [this.generateDNDiameter({ displayValue: 'DN 10' })];
  }

  static get selectableItems() {
    return [this.generateDNDiameter({ displayValue: 'DN 10' }), this.generateDNDiameter({ displayValue: 'DN 11' })];
  }

  static get selectedItemInList() {
    return [
      {
        property: 'Type',
        selectedValue: this.generateType({ value: 'Flex Pipe' }),
      },
    ];
  }

  static get keyDownEventCode38() {
    return {
      event: { keyCode: 38 },
      element: PropertiesTableComponentMocks.keyDownEventElement,
    };
  }

  static get keyDownEventCode40() {
    return {
      event: { keyCode: 40 },
      element: PropertiesTableComponentMocks.keyDownEventElement,
    };
  }

  static get keyDownEventCodeUndefined() {
    return {
      event: { keyCode: undefined },
      element: PropertiesTableComponentMocks.keyDownEventElement,
    };
  }

  static get selectedItem() {
    return {
      ...this.generateDiameter({ value: '12' }),
      value: 'Test',
      searchValue: 'Test',
    };
  }

  static get selectableProperties() {
    return {
      Type: [
        this.generateType({ value: 'Cover', disabled: true }),
        this.generateType({ value: 'Flex', softSelected: true }),
      ],
      Diameter: [this.generateDiameter({ value: '12' }), this.generateDiameter({ value: '16' })],
    };
  }

  static get selectedItems() {
    return [
      {
        selectedValue: this.generateDiameter({
          value: '12',
          measureUnit: MeasureUnit.mm,
        }),
        property: 'Type',
      },
      {
        selectedValue: this.generateDiameter({
          value: '12',
          measureUnit: MeasureUnit.mm,
        }),
        property: 'Diameter1',
      },
    ];
  }

  static get selectedTypeItem() {
    return [
      {
        selectedValue: this.generateDiameter({
          value: '12',
          measureUnit: MeasureUnit.mm,
        }),
        property: 'Type',
      },
    ];
  }

  static get selectedDiameter16Item() {
    return [
      {
        selectedValue: this.generateDiameter({
          value: '16',
          measureUnit: MeasureUnit.mm,
        }),
        property: 'Diameter1',
      },
    ];
  }

  static get selectedDiameter12Item() {
    return [
      {
        selectedValue: this.generateDiameter({
          value: '12',
          measureUnit: MeasureUnit.mm,
        }),
        property: 'Diameter1',
      },
    ];
  }

  static get selectablePropertiesWithOneDisabledTypeItem() {
    return {
      ['Type']: [
        this.generateType({ value: 'Cover' }),
        this.generateType({ value: 'Flexible' }),
        this.generateType({ value: 'Flex', disabled: true }),
        this.generateType({ value: 'Cross' }),
      ],
      ['Diameter1']: PropertiesTableComponentMocks.diameterList,
      ['Diameter2']: PropertiesTableComponentMocks.diameterList,
    };
  }

  static get selectablePropertiesWithOneEnabledTypeItem() {
    return {
      ['Type']: [
        this.generateType({ value: 'Cover', disabled: true }),
        this.generateType({ value: 'Flexible' }),
        this.generateType({ value: 'Flex', disabled: true }),
        this.generateType({ value: 'Cross', disabled: true }),
      ],
      ['Diameter1']: PropertiesTableComponentMocks.diameterList,
      ['Diameter2']: PropertiesTableComponentMocks.diameterList,
    };
  }

  static get invalidTypeSelectableProp() {
    return {
      ['Type']: [this.generateType({ value: '-' })],
      ['Diameter1']: PropertiesTableComponentMocks.diameterList,
      ['Diameter2']: PropertiesTableComponentMocks.diameterList,
    };
  }

  static get softSelectedItem() {
    return [
      {
        property: 'Type',
        selectedValue: this.generateType({ value: 'Cover', softSelected: true }),
      },
    ];
  }

  static get selectedDiameterItem() {
    return [
      {
        property: 'Diameter1Description',
        selectedValue: this.generateDiameter({ value: '89' }),
      },
    ];
  }

  static get componentsQueryResultWithCorrectTrimbleId() {
    return [
      {
        componentId: '46365c0c-9c48-49c4-a3d2-6db6165399a9',
        product: {
          name: 'Cover 89',
        },
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                Diameter1Description: '89',
                Diameter1: 89,
                Length2: 39,
                ExternalLength1: 38,
                Type: 'Cover',
              },
            },
          },
        ],
      },
    ];
  }

  static get componentsQueryResultWithoutTrimbleId() {
    return [
      {
        product: {
          name: 'Cover 89',
        },
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                Diameter1Description: '89',
                Diameter1: 89,
                Length2: 39,
                ExternalLength1: 38,
              },
            },
          },
        ],
      },
    ];
  }

  static get softSelectedDiameterItem() {
    return [
      {
        property: 'Diameter1',
        selectedValue: this.generateDiameter({
          value: '12',
          softSelected: true,
        }),
      },
    ];
  }

  static get selectedItemWithInvalidSelectedValue() {
    return [{ property: 'Type', selectedValue: undefined }];
  }

  static get selectedItemWithInvalidDisplayValue() {
    return [
      {
        property: 'Type',
        selectedValue: {
          ...this.generateType({ value: 'Cross' }),
          displayValue: undefined,
        },
      },
    ];
  }

  static get selectedItemsForFiltering() {
    return [
      {
        property: 'Type',
        selectedValue: this.generateType({
          value: PropertiesTableComponentMocks.typeCrossDistributor,
        }),
      },
      {
        property: 'Diameter2Description',
        selectedValue: this.generateDiameter({ value: '15' }),
      },
      {
        property: 'Diameter3Description',
        selectedValue: this.generateDiameter({ value: '15' }),
      },
    ];
  }

  static get unselectedColumns() {
    return ['Diameter1Description', 'Diameter4Description'];
  }

  static get selectablePropertiesForFiltering() {
    return {
      Type: [
        this.generateType({
          value: PropertiesTableComponentMocks.typeCrossDistributor,
        }),
        this.generateType({ value: PropertiesTableComponentMocks.typeCross }),
      ],
      Diameter1Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 }),
      ],
      Diameter2Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 }),
      ],
      Diameter3Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 }),
        this.generateDiameterWithSortingValue({ value: 8 }),
      ],
      Diameter4Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 }),
      ],
    };
  }

  static get expectedSelectablePropertiesForFiltering() {
    return {
      Type: [
        this.generateType({
          value: PropertiesTableComponentMocks.typeCrossDistributor,
        }),
        this.generateType({ value: PropertiesTableComponentMocks.typeCross }),
      ],
      Diameter1Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
      ],
      Diameter2Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 }),
      ],
      Diameter3Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 }),
        this.generateDiameterWithSortingValue({ value: 8 }),
      ],
      Diameter4Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
      ],
    };
  }

  static get expectedSelectablePropertiesWithDisableElement() {
    return {
      Type: [
        this.generateType({
          value: PropertiesTableComponentMocks.typeCrossDistributor,
        }),
        this.generateType({ value: PropertiesTableComponentMocks.typeCross }),
      ],
      Diameter1Description: [
        this.generateDiameterWithSortingValue({ value: 15, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
      ],
      Diameter2Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 }),
      ],
      Diameter3Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 }),
        this.generateDiameterWithSortingValue({ value: 8 }),
      ],
      Diameter4Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
      ],
    };
  }

  static get selectedColumns() {
    return ['Type', 'Diameter2Description', 'Diameter3Description'];
  }

  static get selectablePropsForFilterColumns() {
    return {
      Type: [
        this.generateType({
          value: PropertiesTableComponentMocks.typeCrossDistributor,
        }),
        this.generateType({
          value: PropertiesTableComponentMocks.typeCross,
          disabled: true,
        }),
      ],
      Diameter1Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
      ],
      Diameter2Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
      ],
      Diameter3Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 8 }),
      ],
      Diameter4Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
      ],
    };
  }

  static get selectablePropsForFilterColumns2() {
    return {
      Type: [
        this.generateType({
          value: PropertiesTableComponentMocks.typeCrossDistributor,
        }),
        this.generateType({
          value: PropertiesTableComponentMocks.typeCross,
          disabled: true,
        }),
      ],
      Diameter1Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
      ],
      Diameter2Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
      ],
      Diameter3Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 8, disabled: true }),
      ],
      Diameter4Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
      ],
    };
  }

  static get dataQueryResultForFiltering() {
    return [
      {
        productId: 'test',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                Type: this.typeCrossDistributor,
                Diameter1Description: '15',
                Diameter2Description: '15',
                Diameter3Description: '15',
                Diameter4Description: '15',
              },
            },
          },
        ],
      },
      {
        productId: 'test2',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                Type: this.typeCross,
                Diameter1Description: '18',
                Diameter2Description: '18',
                Diameter3Description: '18',
                Diameter4Description: '18',
              },
            },
          },
        ],
      },
      {
        productId: 'test3',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                Type: this.typeCrossDistributor,
                Diameter1Description: '15',
                Diameter2Description: '15',
                Diameter3Description: '8',
                Diameter4Description: '15',
              },
            },
          },
        ],
      },
    ];
  }

  static get dataQueryResultWithoutDiam1Properties() {
    return [
      {
        productId: 'test',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                Type: this.typeCrossDistributor,
                Diameter2Description: '15',
                Diameter3Description: '15',
                Diameter4Description: '15',
              },
            },
          },
        ],
      },
      {
        productId: 'test2',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                Type: this.typeCross,
                Diameter2Description: '18',
                Diameter3Description: '18',
                Diameter4Description: '18',
              },
            },
          },
        ],
      },
      {
        productId: 'test3',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                Type: this.typeCrossDistributor,
                Diameter2Description: '15',
                Diameter3Description: '8',
                Diameter4Description: '15',
              },
            },
          },
        ],
      },
    ];
  }

  static get dataQueryResultWithoutDiam2Properties() {
    return [
      {
        productId: 'test',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                Type: this.typeCrossDistributor,
                Diameter1Description: '15',
                Diameter2Description: '15',
                Diameter3Description: '15',
                Diameter4Description: '15',
              },
            },
          },
        ],
      },
      {
        productId: 'test2',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                Type: this.typeCross,
                Diameter1Description: '18',
                Diameter3Description: '18',
                Diameter2Description: '15',
                Diameter4Description: '18',
              },
            },
          },
        ],
      },
      {
        productId: 'test3',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                Type: this.typeCrossDistributor,
                Diameter1Description: '15',
                Diameter3Description: '8',
                Diameter4Description: '15',
              },
            },
          },
        ],
      },
    ];
  }

  static divMock = document.createElement('div') as HTMLElement;

  private static readonly keyDownEventElement = {
    nextElementSibling: { focus: () => {} },
  };

  // mocks for edit mode
  static readonly valuesForEditProperties = [
    {
      disabled: false,
      displayValue: PropertiesTableComponentMocks.valueBrassCoupling,
      measureUnit: 0,
      softSelected: false,
      sortingValue: undefined,
      value: PropertiesTableComponentMocks.valueBrassCoupling,
    },
    {
      disabled: false,
      displayValue: PropertiesTableComponentMocks.valuePPSUCoupling,
      measureUnit: 0,
      softSelected: false,
      sortingValue: undefined,
      value: PropertiesTableComponentMocks.valuePPSUCoupling,
    },
  ];

  static readonly valuesForEditPropertiesWithoutSelectedValue = [
    {
      disabled: false,
      displayValue: '3RS-15°',
      measureUnit: 0,
      softSelected: false,
      sortingValue: undefined,
      value: '3RS-15°',
    },
    {
      disabled: false,
      displayValue: PropertiesTableComponentMocks.valuePPSUCoupling,
      measureUnit: 0,
      softSelected: false,
      sortingValue: undefined,
      value: PropertiesTableComponentMocks.valuePPSUCoupling,
    },
  ];

  static readonly valueForSelectableProp = {
    Type: [
      {
        disabled: false,
        displayValue: PropertiesTableComponentMocks.valueBrassCoupling,
        measureUnit: 0,
        softSelected: false,
        sortingValue: undefined,
        value: PropertiesTableComponentMocks.valueBrassCoupling,
      },
    ],
  };

  /**
   * Gets event for preselection
   * @param items test items
   * @param datasource test datasource
   * @returns event
   */
  static getEventForPreselection(items, datasource) {
    return {
      component: {
        option(prop: string) {
          if (prop === 'items') {
            return items;
          }
          return datasource;
        },
        scrollTo(index: number) {
          return;
        },
        selectItem(index: number) {
          return;
        },
        scrollToItem(index: number) {
          return;
        },
      },
    };
  }

  /**
   * Generates type
   * @param value string
   * @param [disabled] = false
   * @param [softSelected] = false
   * @returns Obj - Returns a specified type based on the input data.
   */
  private static generateType({
    value,
    disabled = false,
    softSelected = false,
  }: {
    value: string;
    displayValue?: string;
    disabled?: boolean;
    softSelected?: boolean;
  }) {
    return {
      value,
      displayValue: value,
      searchValue: value,
      disabled,
      softSelected,
      measureUnit: MeasureUnit.none,
    };
  }

  /**
   * Generates diameter with sorting value
   * @param value number
   * @param [disabled] = false
   * @param [softSelected] = false
   * @param [measureUnit] = MeasureUnit.none
   * @returns Obj - Returns a specified diameter based on the input data.
   */
  private static generateDNDiameter({
    displayValue,
    disabled = false,
    softSelected = false,
  }: {
    displayValue: string;
    disabled?: boolean;
    softSelected?: boolean;
  }) {
    return {
      displayValue,
      value: replace(displayValue, ' ', ''),
      disabled,
      softSelected,
      measureUnit: MeasureUnit.DN,
    };
  }

  /**
   * Generates diameter with sorting value
   * @param value string
   * @param [disabled] = false
   * @param [softSelected] = false
   * @param [measureUnit] = MeasureUnit.none
   * @returns Obj - Returns a specified diameter based on the input data.
   */
  private static generateDiameter({
    value,
    disabled = false,
    softSelected = false,
    measureUnit = MeasureUnit.none,
  }: {
    value: string;
    disabled?: boolean;
    softSelected?: boolean;
    measureUnit?: MeasureUnit;
  }) {
    return {
      value,
      displayValue: value,
      disabled,
      softSelected,
      measureUnit,
    };
  }

  /**
   * Generates diameter with sorting value
   * @param value number
   * @param [disabled] = false
   * @param [softSelected] = false
   * @param [measureUnit] = MeasureUnit.none
   * @returns Obj - Returns a specified diameter based on the input data.
   */
  private static generateDiameterWithSortingValue({
    value,
    disabled = false,
    softSelected = false,
    measureUnit = MeasureUnit.none,
  }: {
    value: number;
    disabled?: boolean;
    softSelected?: boolean;
    measureUnit?: MeasureUnit;
  }) {
    return {
      value: value.toString(),
      displayValue: value.toString(),
      sortingValue: value,
      disabled,
      softSelected,
      measureUnit,
    };
  }
}
