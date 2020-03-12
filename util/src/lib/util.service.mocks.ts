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
  private static readonly idDiam16RoundedCategory =
    'cbc06150-3e39-43f2-b3bf-bb90dacf8f26';
  private static readonly idDiam89RoundedCategory =
    '46365c0c-9c48-49c4-a3d2-6db6165399a9';

  static get diameter1Description(): SelectableProperties {
    return {
      Diameter1Description: [
        this.generateDiameter({ value: '16', sortingValue: undefined }),
        this.generateDiameter({ value: '50', sortingValue: '50' }),
        this.generateDiameter({ value: '60', sortingValue: undefined }),
        this.generateDiameter({ value: '89', sortingValue: '89' }),
        this.generateDiameter({
          value: 'Flexible Pipe',
          sortingValue: undefined
        }),
        this.generateDiameter({ value: 'Pipe', sortingValue: undefined }),
        this.generateDiameter({
          value: '1mm',
          sortingValue: '1',
          measureUnit: MeasureUnit.mm
        }),
        this.generateDiameter({
          value: 'DN15',
          displayValue: 'DN 15',
          sortingValue: '15',
          measureUnit: MeasureUnit.DN
        })
      ]
    };
  }

  static get category() {
    return {
      propertyName: 'Diameter1Description',
      sortingPropertyName: 'Diameter1',
      translationKey: 'diameter'
    };
  }

  static get properties() {
    return [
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
    ];
  }

  static get pipeComponent() {
    return {
      attributeSets: {
        item: {
          data: {
            category: 'FLOWPATH',
            manufacturer: 'manufacturerId',
            productLine: 'productLineId'
          }
        }
      }
    };
  }

  static get bendComponent() {
    return {
      attributeSets: {
        item: {
          data: {
            category: 'BEND',
            manufacturer: 'manufacturerId',
            productLine: 'productLineId'
          }
        }
      }
    };
  }

  static get couplingComponent() {
    return {
      attributeSets: {
        item: {
          data: {
            category: 'COUPLING',
            manufacturer: 'manufacturerId',
            productLine: 'productLineId'
          }
        }
      }
    };
  }

  static get components() {
    return [
      {
        id: UtilServiceMocks.idDiam16RoundedCategory,
        attributeSets: {
          catalogArticle: {
            data: {
              Diameter1: undefined,
              Diameter1Description: '16',
              Subcategory: 'ROUNDED',
              Type: 'Cover'
            }
          }
        }
      },
      {
        id: UtilServiceMocks.idDiam89RoundedCategory,
        attributeSets: {
          catalogArticle: {
            data: {
              Diameter1: '89',
              Diameter1Description: '89',
              Subcategory: 'ROUNDED',
              Type: 'Cover'
            }
          }
        }
      },
      {
        id: 'cbc06130-3e39-43f2-b3bf-bb90dacf8f26',
        attributeSets: {
          catalogArticle: {
            data: {
              Diameter1: undefined,
              Diameter1Description: 'Pipe',
              Subcategory: 'ROUNDED',
              Type: 'Cover'
            }
          }
        }
      },
      {
        id: 'cbc06130-3e39-43f2-b3bf-bb90dacf8f26',
        attributeSets: {
          catalogArticle: {
            data: {
              Diameter1: undefined,
              Diameter1Description: 'Flexible Pipe',
              Subcategory: 'ROUNDED',
              Type: 'Cover'
            }
          }
        }
      },
      {
        id: UtilServiceMocks.idDiam16RoundedCategory,
        attributeSets: {
          catalogArticle: {
            data: {
              Diameter1: undefined,
              Diameter1Description: '60',
              Subcategory: 'ROUNDED',
              Type: 'Cover'
            }
          }
        }
      },
      {
        id: UtilServiceMocks.idDiam89RoundedCategory,
        attributeSets: {
          catalogArticle: {
            data: {
              Diameter1: '50',
              Diameter1Description: '50',
              Subcategory: 'ROUNDED',
              Type: 'Cover'
            }
          }
        }
      },
      {
        id: UtilServiceMocks.idDiam89RoundedCategory,
        attributeSets: {
          catalogArticle: {
            data: {
              Diameter1: '15',
              Diameter1Description: 'DN15',
              Subcategory: 'ROUNDED',
              Type: 'Cover'
            }
          }
        }
      },
      {
        id: UtilServiceMocks.idDiam89RoundedCategory,
        attributeSets: {
          catalogArticle: {
            data: {
              Diameter1: '1',
              Diameter1Description: '1mm',
              Subcategory: 'ROUNDED',
              Type: 'Cover'
            }
          }
        }
      }
    ];
  }

  static get itemWithComponents() {
    return {
      category: 'endpiece',
      components: UtilServiceMocks.components
    };
  }

  static get selectableItems() {
    return {
      selectableItems: {
        Type: [
          {
            disabled: false,
            displayValue: 'Cover',
            measureUnit: 0,
            softSelected: false,
            sortingValue: undefined,
            value: 'Cover'
          }
        ],
        Diameter1Description:
          UtilServiceMocks.diameter1Description.Diameter1Description
      }
    };
  }

  static get itemWithoutComponents() {
    return {
      category: 'endpiece',
      components: []
    };
  }

  static get emptySelectableItems() {
    return {
      selectableItems: {}
    };
  }

  static get categories() {
    return new Map([
      [
        'endpiece',
        [UtilServiceMocks.properties[0], UtilServiceMocks.properties[1]]
      ],
      ['bend', UtilServiceMocks.properties],
      ['connection', UtilServiceMocks.properties]
    ]);
  }

  static get categoriesKeys() {
    return [
      {
        id: 'bend',
        name: 'bend'
      },
      {
        id: 'connection',
        name: 'connection'
      },
      {
        id: 'endpiece',
        name: 'endpiece'
      }
    ];
  }

  static get itemWithOneComponent() {
    return {
      category: UtilServiceMocks.category,
      component: UtilServiceMocks.components[0]
    };
  }

  static get itemWithDiameter1Description() {
    return {
      Diameter1Description: [
        UtilServiceMocks.diameter1Description.Diameter1Description[0]
      ]
    };
  }

  static get mockedSelectableProperty() {
    return UtilServiceMocks.diameter1Description.Diameter1Description[0];
  }

  static get itemWithOneComponentWithUndefinedData() {
    return {
      category: UtilServiceMocks.category,
      component: {
        id: UtilServiceMocks.idDiam16RoundedCategory,
        attributeSets: {
          catalogArticle: {
            data: undefined
          }
        }
      }
    };
  }

  static get itemWithEmptyDiameter1Description() {
    return {
      Diameter1Description: [new SelectableItem()]
    };
  }

  static get itemWithUndefinedComponent() {
    return {
      category: UtilServiceMocks.category,
      component: undefined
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
    measureUnit = MeasureUnit.none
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
      measureUnit
    };
  }
}
