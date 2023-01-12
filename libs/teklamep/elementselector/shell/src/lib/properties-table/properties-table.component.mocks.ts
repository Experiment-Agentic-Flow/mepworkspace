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
    return { ['type']: ['typeTest1', 'typeTest2'] };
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
        property: 'type',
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
      type: [
        this.generateType({ value: 'Cover', disabled: true }),
        this.generateType({ value: 'Flex', softSelected: true }),
      ],
      diameter: [this.generateDiameter({ value: '12' }), this.generateDiameter({ value: '16' })],
    };
  }

  static get selectedItems() {
    return [
      {
        selectedValue: this.generateDiameter({
          value: '12',
          measureUnit: MeasureUnit.mm,
        }),
        property: 'type',
      },
      {
        selectedValue: this.generateDiameter({
          value: '12',
          measureUnit: MeasureUnit.mm,
        }),
        property: 'diameter1',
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
        property: 'type',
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
        property: 'diameter1',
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
        property: 'diameter1',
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

  static get selectablePropertiesWithOneTypeItem() {
    return {
      ['Type']: [
        this.generateType({ value: 'Flexible' })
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
        property: 'type',
        selectedValue: this.generateType({ value: 'Cover', softSelected: true }),
      },
    ];
  }

  static get selectedDiameterItem() {
    return [
      {
        property: 'diameter1Description',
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
                diameter1Description: '89',
                diameter1: 89,
                length2: 39,
                externalLength1: 38,
                type: 'Cover',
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
                diameter1Description: '89',
                diameter1: 89,
                length2: 39,
                externalLength1: 38,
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
        property: 'diameter1',
        selectedValue: this.generateDiameter({
          value: '12',
          softSelected: true,
        }),
      },
    ];
  }

  static get selectedItemWithInvalidSelectedValue() {
    return [{ property: 'type', selectedValue: undefined }];
  }

  static get selectedItemWithInvalidDisplayValue() {
    return [
      {
        property: 'type',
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
        property: 'type',
        selectedValue: this.generateType({
          value: PropertiesTableComponentMocks.typeCrossDistributor,
        }),
      },
      {
        property: 'diameter2Description',
        selectedValue: this.generateDiameter({ value: '15' }),
      },
      {
        property: 'diameter3Description',
        selectedValue: this.generateDiameter({ value: '15' }),
      },
    ];
  }

  static get unselectedColumns() {
    return ['diameter1Description', 'diameter4Description'];
  }

  static get selectablePropertiesForFiltering() {
    return {
      type: [
        this.generateType({
          value: PropertiesTableComponentMocks.typeCrossDistributor,
        }),
        this.generateType({ value: PropertiesTableComponentMocks.typeCross }),
      ],
      diameter1Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 }),
      ],
      diameter2Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 }),
      ],
      diameter3Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 }),
        this.generateDiameterWithSortingValue({ value: 8 }),
      ],
      diameter4Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 }),
      ],
    };
  }

  static get expectedSelectablePropertiesForFiltering() {
    return {
      type: [
        this.generateType({
          value: PropertiesTableComponentMocks.typeCrossDistributor,
        }),
        this.generateType({ value: PropertiesTableComponentMocks.typeCross }),
      ],
      diameter1Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
      ],
      diameter2Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 }),
      ],
      diameter3Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 }),
        this.generateDiameterWithSortingValue({ value: 8 }),
      ],
      diameter4Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
      ],
    };
  }

  static get expectedSelectablePropertiesWithDisableElement() {
    return {
      type: [
        this.generateType({
          value: PropertiesTableComponentMocks.typeCrossDistributor,
        }),
        this.generateType({ value: PropertiesTableComponentMocks.typeCross }),
      ],
      diameter1Description: [
        this.generateDiameterWithSortingValue({ value: 15, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
      ],
      diameter2Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 }),
      ],
      diameter3Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 }),
        this.generateDiameterWithSortingValue({ value: 8 }),
      ],
      diameter4Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
      ],
    };
  }

  static get selectedColumns() {
    return ['type', 'diameter2Description', 'diameter3Description'];
  }

  static get selectablePropsForFilterColumns() {
    return {
      type: [
        this.generateType({
          value: PropertiesTableComponentMocks.typeCrossDistributor,
        }),
        this.generateType({
          value: PropertiesTableComponentMocks.typeCross,
          disabled: true,
        }),
      ],
      diameter1Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
      ],
      diameter2Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
      ],
      diameter3Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 8 }),
      ],
      diameter4Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
      ],
    };
  }

  static get selectablePropsForFilterColumns2() {
    return {
      type: [
        this.generateType({
          value: PropertiesTableComponentMocks.typeCrossDistributor,
        }),
        this.generateType({
          value: PropertiesTableComponentMocks.typeCross,
          disabled: true,
        }),
      ],
      diameter1Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
      ],
      diameter2Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
      ],
      diameter3Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 8, disabled: true }),
      ],
      diameter4Description: [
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
                type: this.typeCrossDistributor,
                diameter1Description: '15',
                diameter2Description: '15',
                diameter3Description: '15',
                diameter4Description: '15',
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
                type: this.typeCross,
                diameter1Description: '18',
                diameter2Description: '18',
                diameter3Description: '18',
                diameter4Description: '18',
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
                type: this.typeCrossDistributor,
                diameter1Description: '15',
                diameter2Description: '15',
                diameter3Description: '8',
                diameter4Description: '15',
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
                type: this.typeCrossDistributor,
                diameter2Description: '15',
                diameter3Description: '15',
                diameter4Description: '15',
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
                type: this.typeCross,
                diameter2Description: '18',
                diameter3Description: '18',
                diameter4Description: '18',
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
                type: this.typeCrossDistributor,
                diameter2Description: '15',
                diameter3Description: '8',
                diameter4Description: '15',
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
                type: this.typeCrossDistributor,
                diameter1Description: '15',
                diameter2Description: '15',
                diameter3Description: '15',
                diameter4Description: '15',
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
                type: this.typeCross,
                diameter1Description: '18',
                diameter3Description: '18',
                diameter2Description: '15',
                diameter4Description: '18',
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
                type: this.typeCrossDistributor,
                diameter1Description: '15',
                diameter3Description: '8',
                diameter4Description: '15',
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

  static readonly valuesForEditPropertiesManyEntries = [
    {
      disabled: false,
      displayValue: PropertiesTableComponentMocks.valuePPSUCoupling,
      measureUnit: 0,
      softSelected: false,
      sortingValue: undefined,
      value: PropertiesTableComponentMocks.valuePPSUCoupling,
    },
    {
      disabled: false,
      displayValue: PropertiesTableComponentMocks.typeCross,
      measureUnit: 0,
      softSelected: false,
      sortingValue: undefined,
      value: PropertiesTableComponentMocks.typeCross,
    },
    {
      disabled: false,
      displayValue: PropertiesTableComponentMocks.valueBrassCoupling,
      measureUnit: 0,
      softSelected: false,
      sortingValue: undefined,
      value: PropertiesTableComponentMocks.valueBrassCoupling,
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
    type: [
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
   *
   * @param items test items
   * @param datasource test datasource
   * @returns event
   */
  static getEventForPreselection(items, datasource) {
    return {
      component: {
        option: (prop: string) => (prop === 'items' ? items : datasource),
        scrollTo: (index: number) => {},
        selectItem: (index: number) => {},
        scrollToItem: (index: number) => {},
      },
    };
  }

  /**
   * Generates type
   *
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
   *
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
   *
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
   *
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
