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

export class UtilServiceMocks {
  static get diameter1Description(): SelectableProperties {
    return {
      Diameter1Description: [
        this.testDiameter1Description16,
        {
          ...this.testDiameter1Description16,
          displayValue: '50',
          sortingValue: '50',
          value: '50'
        },
        {
          ...this.testDiameter1Description16,
          displayValue: '60',
          value: '60'
        },
        {
          ...this.testDiameter1Description16,
          displayValue: '89',
          sortingValue: '89',
          value: '89'
        },
        {
          ...this.testDiameter1Description16,
          displayValue: 'Flexible Pipe',
          value: 'Flexible Pipe'
        },
        {
          ...this.testDiameter1Description16,
          displayValue: 'Pipe',
          value: 'Pipe'
        },
        {
          ...this.testDiameter1Description16,
          displayValue: '1mm',
          measureUnit: MeasureUnit.mm,
          sortingValue: '1',
          value: '1mm'
        },
        {
          ...this.testDiameter1Description16,
          displayValue: 'DN 15',
          measureUnit: MeasureUnit.DN,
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
      this.testRoundCoverDiam16,
      {
        ...this.testRoundCoverDiam16,
        id: '46365c0c-9c48-49c4-a3d2-6db6165399a9',
        attributeSets: {
          catalogArticle: {
            data: {
              Diameter1: '89',
              Diameter1Description: '89'
            }
          }
        }
      },
      {
        ...this.testRoundCoverDiam16,
        id: 'cbc06130-3e39-43f2-b3bf-bb90dacf8f26',
        attributeSets: {
          catalogArticle: {
            data: {
              Diameter1Description: 'Pipe'
            }
          }
        }
      },
      {
        ...this.testRoundCoverDiam16,
        id: 'cbc06130-3e39-43f2-b3bf-bb90dacf8f26',
        attributeSets: {
          catalogArticle: {
            data: {
              Diameter1Description: 'Flexible Pipe'
            }
          }
        }
      },
      {
        ...this.testRoundCoverDiam16,
        id: 'cbc06150-3e39-43f2-b3bf-bb90dacf8f26',
        attributeSets: {
          catalogArticle: {
            data: {
              Diameter1Description: '60'
            }
          }
        }
      },
      {
        ...this.testRoundCoverDiam16,
        id: '46365c0c-9c48-49c4-a3d2-6db6165399a9',
        attributeSets: {
          catalogArticle: {
            data: {
              Diameter1: '50',
              Diameter1Description: '50'
            }
          }
        }
      },
      {
        ...this.testRoundCoverDiam16,
        id: '46365c0c-9c48-49c4-a3d2-6db6165399a9',
        attributeSets: {
          catalogArticle: {
            data: {
              Diameter1: '15',
              Diameter1Description: 'DN15'
            }
          }
        }
      },
      {
        ...this.testRoundCoverDiam16,
        id: '46365c0c-9c48-49c4-a3d2-6db6165399a9',
        attributeSets: {
          catalogArticle: {
            data: {
              Diameter1: '1',
              Diameter1Description: '1mm'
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
            displayValue: this.testRoundCoverDiam16.attributeSets.catalogArticle
              .data.Type,
            measureUnit: 0,
            softSelected: false,
            sortingValue: undefined,
            value: this.testRoundCoverDiam16.attributeSets.catalogArticle.data
              .Type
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

  private static readonly testDiameter1Description16 = {
    disabled: false,
    displayValue: '16',
    measureUnit: MeasureUnit.none,
    softSelected: false,
    sortingValue: undefined,
    value: '16'
  };

  private static readonly testRoundCoverDiam16 = {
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
  };
}
