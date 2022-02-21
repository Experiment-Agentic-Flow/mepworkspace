/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  typeTranslateKey,
  searchModeContains,
  incomingDiameterTranslateKey,
  outgoingDiameterTranslateKey
} from './util-data';
import { SelectableProperties } from './selectable-properties';
import { MeasureUnit } from './measure-unit';
import { SelectableItem } from './selectable-item';

export class UtilServiceMocks {
  private static readonly idDiam16RoundedCategory = 'cbc06150-3e39-43f2-b3bf-bb90dacf8f26';
  private static readonly idDiam89RoundedCategory = '46365c0c-9c48-49c4-a3d2-6db6165399a9';

  static get diameter1Description(): SelectableProperties {
    return {
      diameter1Description: [
        this.generateDiameter({ value: '16', displayValue: '16 mm', sortingValue: undefined, measureUnit: MeasureUnit.mm}),
        this.generateDiameter({ value: '50', displayValue: '50 mm', sortingValue: '50' , measureUnit:MeasureUnit.mm}),
        this.generateDiameter({ value: '60', displayValue: '60 mm', sortingValue: undefined, measureUnit:MeasureUnit.mm }),
        this.generateDiameter({ value: '89', displayValue: '89 mm',sortingValue: '89', measureUnit:MeasureUnit.mm}),
        this.generateDiameter({
          value: 'Flexible Pipe',
          sortingValue: undefined,
        }),
        this.generateDiameter({ value: 'Pipe', sortingValue: undefined }),
        this.generateDiameter({
          value: '1mm',
          sortingValue: '1',
          measureUnit: MeasureUnit.mm,
        }),
        this.generateDiameter({
          value: 'DN15',
          displayValue: 'DN 15',
          sortingValue: '15',
          measureUnit: MeasureUnit.DN,
        }),
      ],
    };
  }

  static get category() {
    return {
      propertyName: 'diameter1Description',
      sortingPropertyName: 'diameter1',
      translationKey: 'diameter',
    };
  }

  static get properties() {
    return [
      {
        propertyName: 'type',
        translationKey: typeTranslateKey,
        searchMode: searchModeContains,
      },
      {
        propertyName: 'diameter1Description',
        translationKey: incomingDiameterTranslateKey,
        sortingPropertyName: 'diameter1',
      },
      {
        propertyName: 'diameter2Description',
        translationKey: outgoingDiameterTranslateKey,
        sortingPropertyName: 'diameter2',
      },
    ];
  }

  static get pipeComponent() {
    return {
      attributeSets: {
        item: {
          data: {
            category: 'FLOWPATH',
            manufacturer: 'manufacturerId',
            productLine: 'productLineId',
          },
        },
      },
    };
  }

  static get pipeComponentTopazV3() {
    return {
      product: {
        class: 'Pipe',
      },
    };
  }

  static get ductComponent() {
    return {
      attributeSets: {
        item: {
          data: {
            category: 'FLOWPATHRECT',
            manufacturer: 'manufacturerId',
            productLine: 'productLineId',
          },
        },
      },
    };
  }

  static get bendComponent() {
    return {
      attributeSets: {
        item: {
          data: {
            category: 'BEND',
            manufacturer: 'manufacturerId',
            productLine: 'productLineId',
          },
        },
      },
    };
  }

  static get couplingComponent() {
    return {
      attributeSets: {
        item: {
          data: {
            category: 'COUPLING',
            manufacturer: 'manufacturerId',
            productLine: 'productLineId',
          },
        },
      },
    };
  }

  static get components() {
    return [
      {
        id: UtilServiceMocks.idDiam16RoundedCategory,
        attributeSets: {
          catalogArticle: {
            data: {
              diameter1: undefined,
              diameter1Description: '16',
              subcategory: 'ROUNDED',
              type: 'Cover',
            },
          },
        },
      },
      {
        id: UtilServiceMocks.idDiam89RoundedCategory,
        attributeSets: {
          catalogArticle: {
            data: {
              diameter1: '89',
              diameter1Description: '89',
              subcategory: 'ROUNDED',
              type: 'Cover',
            },
          },
        },
      },
      {
        id: 'cbc06130-3e39-43f2-b3bf-bb90dacf8f26',
        attributeSets: {
          catalogArticle: {
            data: {
              diameter1: undefined,
              diameter1Description: 'Pipe',
              subcategory: 'ROUNDED',
              type: 'Cover',
            },
          },
        },
      },
      {
        id: 'cbc06130-3e39-43f2-b3bf-bb90dacf8f26',
        attributeSets: {
          catalogArticle: {
            data: {
              diameter1: undefined,
              diameter1Description: 'Flexible Pipe',
              subcategory: 'ROUNDED',
              type: 'Cover',
            },
          },
        },
      },
      {
        id: UtilServiceMocks.idDiam16RoundedCategory,
        attributeSets: {
          catalogArticle: {
            data: {
              diameter1: undefined,
              diameter1Description: '60',
              subcategory: 'ROUNDED',
              type: 'Cover',
            },
          },
        },
      },
      {
        id: UtilServiceMocks.idDiam89RoundedCategory,
        attributeSets: {
          catalogArticle: {
            data: {
              diameter1: '50',
              diameter1Description: '50',
              subcategory: 'ROUNDED',
              type: 'Cover',
            },
          },
        },
      },
      {
        id: UtilServiceMocks.idDiam89RoundedCategory,
        attributeSets: {
          catalogArticle: {
            data: {
              diameter1: '15',
              diameter1Description: 'DN15',
              subcategory: 'ROUNDED',
              type: 'Cover',
            },
          },
        },
      },
      {
        id: UtilServiceMocks.idDiam89RoundedCategory,
        attributeSets: {
          catalogArticle: {
            data: {
              diameter1: '1',
              diameter1Description: '1mm',
              subcategory: 'ROUNDED',
              type: 'Cover',
            },
          },
        },
      },
    ];
  }

  static get componentsTopazV3() {
    return [
      {
        id: UtilServiceMocks.idDiam16RoundedCategory,
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                diameter1: undefined,
                diameter1Description: '16',
                subcategory: 'ROUNDED',
                type: 'Therm 24500 3m',
              },
            },
          },
        ],
      },
      {
        id: UtilServiceMocks.idDiam89RoundedCategory,
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                diameter1: '89',
                diameter1Description: '89',
                subcategory: 'ROUNDED',
                type: 'Therm 24500 3m',
              },
            },
          },
        ],
      },
      {
        id: 'cbc06130-3e39-43f2-b3bf-bb90dacf8f26',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                diameter1: undefined,
                diameter1Description: 'Pipe',
                subcategory: 'ROUNDED',
                type: 'Therm 24500 3m',
              },
            },
          },
        ],
      },
      {
        id: 'cbc06130-3e39-43f2-b3bf-bb90dacf8f26',
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                diameter1: undefined,
                diameter1Description: 'Flexible Pipe',
                subcategory: 'ROUNDED',
                type: 'Therm 24500 3m',
              },
            },
          },
        ],
      },
      {
        id: UtilServiceMocks.idDiam16RoundedCategory,
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                diameter1: undefined,
                diameter1Description: '60',
                subcategory: 'ROUNDED',
                type: 'Therm 24500 3m',
              },
            },
          },
        ],
      },
      {
        id: UtilServiceMocks.idDiam89RoundedCategory,
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                diameter1: '50',
                diameter1Description: '50',
                subcategory: 'ROUNDED',
                type: 'Therm 24500 3m',
              },
            },
          },
        ],
      },
      {
        id: UtilServiceMocks.idDiam89RoundedCategory,
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                diameter1: '15',
                diameter1Description: 'DN15',
                subcategory: 'ROUNDED',
                type: 'Therm 24500 3m',
              },
            },
          },
        ],
      },
      {
        id: UtilServiceMocks.idDiam89RoundedCategory,
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                diameter1: '1',
                diameter1Description: '1mm',
                subcategory: 'ROUNDED',
                type: 'Therm 24500 3m',
              },
            },
          },
        ],
      },
    ];
  }

  static get itemWithComponents() {
    return {
      category: 'endpiece',
      components: UtilServiceMocks.components,
    };
  }

  static get itemWithComponentsTopazV3() {
    return {
      category: 'endpiece',
      components: UtilServiceMocks.componentsTopazV3,
    };
  }

  static get selectableItems() {
    return {
      selectableItems: {
        type: [
          {
            disabled: false,
            displayValue: 'Cover',
            measureUnit: 0,
            softSelected: false,
            sortingValue: undefined,
            value: 'Cover',
          },
        ],
        diameter1Description: Array.from(UtilServiceMocks.diameter1Description.diameter1Description).sortSelectableItem(),
      },
    };
  }

  static get selectableItemsTopazV3() {
    return {
      selectableItems: {
        type: [
          {
            disabled: false,
            displayValue: 'Therm 24500 3m',
            measureUnit: 0,
            softSelected: false,
            sortingValue: undefined,
            value: 'Therm 24500 3m',
          },
        ],
        diameter1Description: Array.from(UtilServiceMocks.diameter1Description.diameter1Description).sortSelectableItem(),
      },
    };
  }

  static get itemWithoutComponents() {
    return {
      category: 'endpiece',
      components: [],
    };
  }

  static get emptySelectableItems() {
    return {
      selectableItems: {},
    };
  }

  static get categories() {
    return new Map([
      ['endpiece', [UtilServiceMocks.properties[0], UtilServiceMocks.properties[1]]],
      ['bend', UtilServiceMocks.properties],
      ['connection', UtilServiceMocks.properties],
    ]);
  }

  static get categoriesKeys() {
    return [
      {
        id: 'bend',
        name: 'bend',
      },
      {
        id: 'connection',
        name: 'connection',
      },
      {
        id: 'endpiece',
        name: 'endpiece',
      },
    ];
  }

  static get itemWithOneComponentTopazV3() {
    return {
      category: UtilServiceMocks.category,
      component: {
        componentId: UtilServiceMocks.idDiam16RoundedCategory,
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                diameter1: undefined,
                diameter1Description: '16',
                subcategory: 'ROUNDED',
                type: 'Cover',
              },
            },
          },
        ],
      },
    };
  }

  static get itemWithOneComponent() {
    return {
      category: UtilServiceMocks.category,
      component: UtilServiceMocks.components[0],
    };
  }

  static get itemWithDiameter1Description() {
    return {
      diameter1Description: [UtilServiceMocks.diameter1Description.diameter1Description[0]],
    };
  }

  static get mockedSelectableProperty() {
    return UtilServiceMocks.diameter1Description.diameter1Description[0];
  }

  static get itemWithOneComponentWithUndefinedData() {
    return {
      category: UtilServiceMocks.category,
      component: {
        id: UtilServiceMocks.idDiam16RoundedCategory,
        attributeSets: {
          catalogArticle: {
            data: undefined,
          },
        },
      },
    };
  }

  static get itemWithEmptyDiameter1Description() {
    return {
      diameter1Description: [new SelectableItem()],
    };
  }

  static get itemWithUndefinedComponent() {
    return {
      category: UtilServiceMocks.category,
      component: undefined,
    };
  }

  /**
   * Generates diameter with sorting value
   * @param value string
   * @param sortingValue string
   * @param [disabled] = false
   * @param [softSelected] = false
   * @param [measureUnit] = MeasureUnit.none
   * @returns Obj - Returns a specified diameter based on the input data.
   */
  private static generateDiameter({
    value,
    sortingValue,
    displayValue,
    disabled = false,
    softSelected = false,
    measureUnit = MeasureUnit.none,
  }: {
    value: string;
    displayValue?: string;
    sortingValue?: string;
    disabled?: boolean;
    softSelected?: boolean;
    measureUnit?: MeasureUnit;
  }) {
    return {
      value,
      displayValue: displayValue ? displayValue : value,
      sortingValue,
      disabled,
      softSelected,
      measureUnit,
    };
  }
}
