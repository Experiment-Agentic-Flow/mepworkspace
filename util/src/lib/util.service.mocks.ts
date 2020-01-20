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

// TO_DO_RAI check this mock

export class UtilServiceMocks {
  static get diameter1Description(): SelectableProperties {
    return {
      Diameter1Description: [
        {
          disabled: false,
          displayValue: '16',
          measureUnit: MeasureUnit.none,
          softSelected: false,
          sortingValue: undefined,
          value: '16'
        },
        {
          disabled: false,
          displayValue: '50',
          measureUnit: MeasureUnit.none,
          softSelected: false,
          sortingValue: '50',
          value: '50'
        },
        {
          disabled: false,
          displayValue: '60',
          measureUnit: MeasureUnit.none,
          softSelected: false,
          sortingValue: undefined,
          value: '60'
        },
        {
          disabled: false,
          displayValue: '89',
          measureUnit: MeasureUnit.none,
          softSelected: false,
          sortingValue: '89',
          value: '89'
        },
        {
          disabled: false,
          displayValue: 'Flexible Pipe',
          measureUnit: MeasureUnit.none,
          softSelected: false,
          sortingValue: undefined,
          value: 'Flexible Pipe'
        },
        {
          disabled: false,
          displayValue: 'Pipe',
          measureUnit: MeasureUnit.none,
          softSelected: false,
          sortingValue: undefined,
          value: 'Pipe'
        },
        {
          disabled: false,
          displayValue: '1mm',
          measureUnit: MeasureUnit.mm,
          softSelected: false,
          sortingValue: '1',
          value: '1mm'
        },
        {
          disabled: false,
          displayValue: 'DN 15',
          measureUnit: MeasureUnit.DN,
          softSelected: false,
          sortingValue: '15',
          value: 'DN15'
        }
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

  static get components() {
    return [
      {
        id: 'cbc06150-3e39-43f2-b3bf-bb90dacf8f26',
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
        id: '46365c0c-9c48-49c4-a3d2-6db6165399a9',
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
        id: 'cbc06150-3e39-43f2-b3bf-bb90dacf8f26',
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
        id: '46365c0c-9c48-49c4-a3d2-6db6165399a9',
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
        id: '46365c0c-9c48-49c4-a3d2-6db6165399a9',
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
        id: '46365c0c-9c48-49c4-a3d2-6db6165399a9',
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
      category: 'endPiece',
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
      category: 'endPiece',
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
        'endPiece',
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
        id: 'endPiece',
        name: 'endPiece'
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

  static get itemWithOneComponentWithUndefinedData() {
    return {
      category: UtilServiceMocks.category,
      component: {
        id: 'cbc06150-3e39-43f2-b3bf-bb90dacf8f26',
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
      Diameter1Description: []
    };
  }

  static get itemWithUndefinedComponent() {
    return {
      category: UtilServiceMocks.category,
      component: undefined
    };
  }
}
