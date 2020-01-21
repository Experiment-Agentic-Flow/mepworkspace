/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { MeasureUnit } from '@contentselectorworkspacenew/es/util';
import { of } from 'rxjs';
import * as _ from 'lodash';
import { Value } from '@contentselectorworkspacenew/shared/data-access-msds';

export class PropertiesTableComponentMocks {
  static divMock = document.createElement('div') as HTMLElement;

  private static readonly keyDownEventElement = {
    nextElementSibling: { focus: () => {} }
  };

  private static get diameterList() {
    return [
      this.generateDiameter({ value: '12' }),
      this.generateDiameter({ value: '14' }),
      this.generateDiameter({ value: '14' }),
      this.generateDiameter({ value: '16' })
    ];
  }

  static get propertiesMock() {
    return [
      { propertyName: 'Type' },
      { propertyName: 'Diameter1' },
      { propertyName: 'Diameter2' }
    ];
  }

  static get itemMock() {
    return this.generateDNDiameter({ displayValue: 'DN 10' });
  }

  static get getManufacturersAndProductLines() {
    return jasmine.createSpyObj('DataAccessMsdsService', [
      'getManufacturersAndProductLines'
    ]);
  }

  static get storeMock() {
    return {
      pipe() {
        return of({
          selectablePropertiesHeader: [],
          selectablePropertiesContent: [],
          components: []
        });
      },
      dispatch() {}
    };
  }

  static get collectionMock(): HTMLCollectionOf<Element> {
    return {
      ...[
        {
          ...PropertiesTableComponentMocks.divMock,
          getElementsByClassName: () => ({
            item: () => PropertiesTableComponentMocks.divMock
          })
        }
      ],
      item: () => PropertiesTableComponentMocks.divMock,
      namedItem: () => PropertiesTableComponentMocks.divMock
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
    return [
      this.generateDNDiameter({ displayValue: 'DN 10' }),
      this.generateDNDiameter({ displayValue: 'DN 11' })
    ];
  }

  static get selectedItemInList() {
    return [
      {
        property: 'Type',
        selectedValue: this.generateType({ value: 'Flex Pipe' })
      }
    ];
  }

  static get keyDownEventCode38() {
    return {
      event: { keyCode: 38 },
      element: PropertiesTableComponentMocks.keyDownEventElement
    };
  }

  static get keyDownEventCode40() {
    return {
      event: { keyCode: 40 },
      element: PropertiesTableComponentMocks.keyDownEventElement
    };
  }

  static get keyDownEventCodeUndefined() {
    return {
      event: { keyCode: undefined },
      element: PropertiesTableComponentMocks.keyDownEventElement
    };
  }

  static get selectedItem() {
    return {
      ...this.generateDiameter({ value: '12' }),
      value: 'Test',
      searchValue: 'Test'
    };
  }

  static get selectableProperties() {
    return {
      Type: [
        this.generateType({ value: 'Cover', disabled: true }),
        this.generateType({ value: 'Flex', softSelected: true })
      ],
      Diameter: [
        this.generateDiameter({ value: '12' }),
        this.generateDiameter({ value: '16' })
      ]
    };
  }

  static get selectedItems() {
    return [
      {
        selectedValue: this.generateDiameter({
          value: '12',
          measureUnit: MeasureUnit.mm
        }),
        property: 'Type'
      },
      {
        selectedValue: this.generateDiameter({
          value: '12',
          measureUnit: MeasureUnit.mm
        }),
        property: 'Diameter1'
      }
    ];
  }

  static get selectedTypeItem() {
    return [
      {
        selectedValue: this.generateDiameter({
          value: '12',
          measureUnit: MeasureUnit.mm
        }),
        property: 'Type'
      }
    ];
  }

  static get selectedDiameter16Item() {
    return [
      {
        selectedValue: this.generateDiameter({
          value: '16',
          measureUnit: MeasureUnit.mm
        }),
        property: 'Diameter1'
      }
    ];
  }

  static get selectedDiameter12Item() {
    return [
      {
        selectedValue: this.generateDiameter({
          value: '12',
          measureUnit: MeasureUnit.mm
        }),
        property: 'Diameter1'
      }
    ];
  }

  static get selectablePropertiesWithOneDisabledTypeItem() {
    return {
      ['Type']: [
        this.generateType({ value: 'Cover' }),
        this.generateType({ value: 'Flexible' }),
        this.generateType({ value: 'Flex', disabled: true }),
        this.generateType({ value: 'Cross' })
      ],
      ['Diameter1']: PropertiesTableComponentMocks.diameterList,
      ['Diameter2']: PropertiesTableComponentMocks.diameterList
    };
  }

  static get selectablePropertiesWithOneEnabledTypeItem() {
    return {
      ['Type']: [
        this.generateType({ value: 'Cover', disabled: true }),
        this.generateType({ value: 'Flexible' }),
        this.generateType({ value: 'Flex', disabled: true }),
        this.generateType({ value: 'Cross', disabled: true })
      ],
      ['Diameter1']: PropertiesTableComponentMocks.diameterList,
      ['Diameter2']: PropertiesTableComponentMocks.diameterList
    };
  }

  static get invalidTypeSelectableProp() {
    return {
      ['Type']: [this.generateType({ value: '-' })],
      ['Diameter1']: PropertiesTableComponentMocks.diameterList,
      ['Diameter2']: PropertiesTableComponentMocks.diameterList
    };
  }

  static get softSelectedItem() {
    return [
      {
        property: 'Type',
        selectedValue: this.generateType({ value: 'Cover', softSelected: true })
      }
    ];
  }

  static get selectedDiameterItem() {
    return [
      {
        property: 'Diameter1Description',
        selectedValue: this.generateDiameter({ value: '89' })
      }
    ];
  }

  static get componentsQueryResultWithCorrectTrimbleId() {
    return [
      this.roundEndpicedDiam16,
      {
        ...this.roundEndpicedDiam16,
        id: '46365c0c-9c48-49c4-a3d2-6db6165399a9',
        attributeSets: {
          item: {
            data: {
              name: 'Cover 89'
            }
          },
          catalogArticle: {
            data: {
              Diameter1Description: '89',
              Diameter1: 89,
              Length2: 39,
              Length3: 0,
              ConnectionType1: 15,
              Length1: 0,
              ExternalLength1: 38,
              OuterDiameter1: 0,
              OuterDiameterLength1: 0,
              BodyOuterDiameter: 0,
              InsulationThickness: 0,
              ArticleProviderName: 'Unspecified',
              Runner: 0,
              Source: 0,
              Subcategory: 'ROUNDED',
              Type: 'Cover',
              Language: 'EN-EN',
              ProductSeries: '1M',
              NormId: 0
            }
          }
        },
        binaries: {
          ModelGeometryTrimBim: {
            fileName:
              '46365c0c-9c48-49c4-a3d2-6db6165399a9_ModelGeometryTrimBim.trb8',
            mimeType: 'application/octet-stream',
            url:
              'https://topaz-stg.mepdevops.com/v1.0/binaries/46365c0c-9c48-49c4-a3d2-6db6165399a9/ModelGeometryTrimBim',
            permanentUrl:
              'https://topaz-stg.mepdevops.com/v1.0/binaries/46365c0c-9c48-49c4-a3d2-6db6165399a9/ModelGeometryTrimBim'
          }
        }
      },
      {
        ...this.roundEndpicedDiam16,
        id: 'e97a986e-9977-4c9c-806c-d36a1a949afe',
        attributeSets: {
          item: {
            data: {
              name: 'Cover 52'
            }
          },
          catalogArticle: {
            data: {
              Diameter1Description: '52',
              Diameter1: 52,
              Length2: 14,
              ExternalLength1: 32
            }
          }
        },
        binaries: {
          ModelGeometryTrimBim: {
            fileName:
              'e97a986e-9977-4c9c-806c-d36a1a949afe_ModelGeometryTrimBim.trb8',
            mimeType: 'application/octet-stream',
            url:
              'https://topaz-stg.mepdevops.com/v1.0/binaries/e97a986e-9977-4c9c-806c-d36a1a949afe/ModelGeometryTrimBim',
            permanentUrl:
              'https://topaz-stg.mepdevops.com/v1.0/binaries/e97a986e-9977-4c9c-806c-d36a1a949afe/ModelGeometryTrimBim'
          }
        }
      }
    ];
  }

  static get componentsQueryResultWithoutTrimbleId() {
    return [
      this.roundEndpicedDiam16,
      {
        ...this.roundEndpicedDiam16.attributeSets,
        attributeSets: {
          item: {
            data: {
              name: 'Cover 89'
            }
          },
          catalogArticle: {
            data: {
              Diameter1Description: '89',
              Diameter1: 89,
              Length2: 39,
              ExternalLength1: 38
            }
          }
        },
        ...this.roundEndpicedDiam16.binaries,
        binaries: {
          ModelGeometryTrimBim: {
            fileName:
              '46365c0c-9c48-49c4-a3d2-6db6165399a9_ModelGeometryTrimBim.trb8',
            url:
              'https://topaz-stg.mepdevops.com/v1.0/binaries/46365c0c-9c48-49c4-a3d2-6db6165399a9/ModelGeometryTrimBim',
            permanentUrl:
              'https://topaz-stg.mepdevops.com/v1.0/binaries/46365c0c-9c48-49c4-a3d2-6db6165399a9/ModelGeometryTrimBim'
          }
        }
      },
      {
        ...this.roundEndpicedDiam16,
        id: 'e97a986e-9977-4c9c-806c-d36a1a949afe',
        attributeSets: {
          item: {
            data: {
              name: 'Cover 52'
            }
          },
          catalogArticle: {
            data: {
              Diameter1Description: '52',
              Diameter1: 52,
              Length2: 14,
              ExternalLength1: 32
            }
          }
        },
        binaries: {
          ModelGeometryTrimBim: {
            fileName:
              'e97a986e-9977-4c9c-806c-d36a1a949afe_ModelGeometryTrimBim.trb8',
            url:
              'https://topaz-stg.mepdevops.com/v1.0/binaries/e97a986e-9977-4c9c-806c-d36a1a949afe/ModelGeometryTrimBim',
            permanentUrl:
              'https://topaz-stg.mepdevops.com/v1.0/binaries/e97a986e-9977-4c9c-806c-d36a1a949afe/ModelGeometryTrimBim'
          }
        }
      }
    ];
  }

  static get softSelectedDiameterItem() {
    return [
      {
        property: 'Diameter1',
        selectedValue: this.generateDiameter({
          value: '12',
          softSelected: true
        })
      }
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
          displayValue: undefined
        }
      }
    ];
  }

  static get selectedItemsForFiltering() {
    return [
      {
        property: 'Type',
        selectedValue: this.generateType({ value: 'Cross Distributor F/F/F/F' })
      },
      {
        property: 'Diameter2Description',
        selectedValue: this.generateDiameter({ value: '22' })
      },
      {
        property: 'Diameter3Description',
        selectedValue: this.generateDiameter({ value: '18' })
      }
    ];
  }

  static get unselectedColumns() {
    return ['Diameter1Description', 'Diameter4Description'];
  }

  static get selectablePropertiesForFiltering() {
    return {
      Type: [
        this.generateType({ value: 'Cross Distributor F/F/F/F' }),
        this.generateType({ value: 'Cross F/F/F/F' })
      ],
      Diameter1Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 }),
        this.generateDiameterWithSortingValue({ value: 22 }),
        this.generateDiameterWithSortingValue({ value: 28 })
      ],
      Diameter2Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 }),
        this.generateDiameterWithSortingValue({ value: 22 }),
        this.generateDiameterWithSortingValue({ value: 28 })
      ],
      Diameter3Description: [
        this.generateDiameterWithSortingValue({ value: 12 }),
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 })
      ],
      Diameter4Description: [
        this.generateDiameterWithSortingValue({ value: 12 }),
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 })
      ]
    };
  }

  static get expectedSelectablePropertiesForFiltering() {
    return {
      Type: [
        this.generateType({ value: 'Cross Distributor F/F/F/F' }),
        this.generateType({ value: 'Cross F/F/F/F' })
      ],
      Diameter1Description: [
        this.generateDiameterWithSortingValue({ value: 15, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 22 }),
        this.generateDiameterWithSortingValue({ value: 28, disabled: true })
      ],
      Diameter2Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 }),
        this.generateDiameterWithSortingValue({ value: 22 }),
        this.generateDiameterWithSortingValue({ value: 28 })
      ],
      Diameter3Description: [
        this.generateDiameterWithSortingValue({ value: 12 }),
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 })
      ],
      Diameter4Description: [
        this.generateDiameterWithSortingValue({ value: 12, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 15, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 18 })
      ]
    };
  }

  static get expectedSelectablePropertiesWithDisableElement() {
    return {
      Type: [
        this.generateType({ value: 'Cross Distributor F/F/F/F' }),
        this.generateType({ value: 'Cross F/F/F/F' })
      ],
      Diameter1Description: [
        this.generateDiameterWithSortingValue({ value: 15, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 22, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 28, disabled: true })
      ],
      Diameter2Description: [
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 }),
        this.generateDiameterWithSortingValue({ value: 22 }),
        this.generateDiameterWithSortingValue({ value: 28 })
      ],
      Diameter3Description: [
        this.generateDiameterWithSortingValue({ value: 12 }),
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 })
      ],
      Diameter4Description: [
        this.generateDiameterWithSortingValue({ value: 12, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 15, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 18 })
      ]
    };
  }

  static get selectedColumns() {
    return ['Type', 'Diameter2Description', 'Diameter3Description'];
  }

  static get selectablePropsForFilterColumns() {
    return {
      Type: [
        this.generateType({ value: 'Cross Distributor F/F/F/F' }),
        this.generateType({ value: 'Cross F/F/F/F', disabled: true })
      ],
      Diameter1Description: [
        this.generateDiameterWithSortingValue({ value: 15, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 22 }),
        this.generateDiameterWithSortingValue({ value: 28, disabled: true })
      ],
      Diameter2Description: [
        this.generateDiameterWithSortingValue({ value: 15, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 22 }),
        this.generateDiameterWithSortingValue({ value: 28 })
      ],
      Diameter3Description: [
        this.generateDiameterWithSortingValue({ value: 12, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 })
      ],
      Diameter4Description: [
        this.generateDiameterWithSortingValue({ value: 12, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 15, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 18 })
      ]
    };
  }

  static get selectablePropsForFilterColumns2() {
    return {
      Type: [
        this.generateType({ value: 'Cross Distributor F/F/F/F' }),
        this.generateType({ value: 'Cross F/F/F/F', disabled: true })
      ],
      Diameter1Description: [
        this.generateDiameterWithSortingValue({ value: 15, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 22 }),
        this.generateDiameterWithSortingValue({ value: 28, disabled: true })
      ],
      Diameter2Description: [
        this.generateDiameterWithSortingValue({ value: 15, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 18, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 22 }),
        this.generateDiameterWithSortingValue({ value: 28, disabled: true })
      ],
      Diameter3Description: [
        this.generateDiameterWithSortingValue({ value: 12, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 15 }),
        this.generateDiameterWithSortingValue({ value: 18 })
      ],
      Diameter4Description: [
        this.generateDiameterWithSortingValue({ value: 12, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 15, disabled: true }),
        this.generateDiameterWithSortingValue({ value: 18 })
      ]
    };
  }

  static get dataQueryResultWithcCompletProperties() {
    // return a full complete request; the last two sheets have complete data
    return [
      // TO_DO_RAI
      // ...this.doubleTeeList,
      ...this.dataQuery,
      {
        ...this.incompletDoubleTeeDiameters28And18,
        attributeSets: {
          ...this.incompletDoubleTeeDiameters28And18.attributeSets,
          catalogArticle: {
            ...this.incompletDoubleTeeDiameters28And18.attributeSets
              .catalogArticle,
            data: {
              ...this.incompletDoubleTeeDiameters28And18.attributeSets
                .catalogArticle.data,
              Diameter2: 28,
              Diameter2Description: '28'
            }
          }
        }
      },
      {
        ...this.incompletDoubleTeeDiameters22And18,
        attributeSets: {
          ...this.incompletDoubleTeeDiameters22And18.attributeSets,
          catalogArticle: {
            ...this.incompletDoubleTeeDiameters22And18.attributeSets
              .catalogArticle,
            data: {
              ...this.incompletDoubleTeeDiameters22And18.attributeSets
                .catalogArticle.data,
              Diameter1: 22,
              Diameter1Description: '22'
            }
          }
        }
      }
    ];
  }

  private static readonly dataQuery = [
    {
      id: 'e9974939-be09-4eac-a9d2-7c7c16e07c90',
      attributeSets: {
        item: {
          data: {
            name: 'Cross Distributor F/F/F/F 18-18-15-15',
            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
            usage: 'Piping',
            category: 'DOUBLETEE',
            subcategory: 'STANDARD'
          }
        },
        catalogArticle: {
          data: {
            Angle3: 90,
            Angle4: -90,
            ZAngle3: 0,
            ZAngle4: 0,
            ConnectionType4: 32,
            Diameter4: 15,
            Diameter4Description: '15',
            Length4: 16,
            ExternalLength4: 18,
            OuterDiameter4: 0,
            OuterDiameterLength4: 0,
            ConnectionType3: 32,
            Diameter3: 15,
            Diameter3Description: '15',
            Length3: 16,
            ExternalLength3: 18,
            OuterDiameter3: 0,
            OuterDiameterLength3: 0,
            ConnectionType2: 32,
            Diameter2: 18,
            Diameter2Description: '18',
            Length2: 16,
            ExternalLength2: 20,
            OuterDiameter2: 0,
            OuterDiameterLength2: 0,
            ConnectionType1: 32,
            Diameter1: 18,
            Diameter1Description: '18',
            Length1: 16,
            ExternalLength1: 20,
            OuterDiameter1: 0,
            OuterDiameterLength1: 0,
            BodyOuterDiameter: 0,
            InsulationThickness: 0,
            ArticleProviderName: 'SANHA GmbH & Co. KG',
            GTIN: '4021343412431',
            ManufacturerArtNo: '1241811815.1',
            ManufacturerUrl:
              'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
            Runner: 0,
            Source: 0,
            Subcategory: 'STANDARD',
            Type: 'Cross Distributor F/F/F/F',
            Language: 'EN-EN',
            ProductSeries: 'Cross Distributor',
            NormId: 0
          }
        }
      },
      binaries: {
        ModelGeometryTrimBim: {
          type: 'TrimBim geometry',
          description: 'TrimBim geometry generated with Stabiplan Content',
          fileName:
            'e9974939-be09-4eac-a9d2-7c7c16e07c90_ModelGeometryTrimBim.trb8',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/e9974939-be09-4eac-a9d2-7c7c16e07c90/ModelGeometryTrimBim',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/e9974939-be09-4eac-a9d2-7c7c16e07c90/ModelGeometryTrimBim'
        }
      }
    },
    {
      id: 'd75a6747-d16f-4b79-ab0a-28d1ca9d1fad',
      attributeSets: {
        item: {
          data: {
            name: 'Cross F/F/F/F 18-18-12-12',
            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
            usage: 'Piping',
            category: 'DOUBLETEE',
            subcategory: 'STANDARD'
          }
        },
        catalogArticle: {
          data: {
            Angle3: 90,
            Angle4: -90,
            ZAngle3: 0,
            ZAngle4: 0,
            ConnectionType4: 32,
            Diameter4: 12,
            Diameter4Description: '12',
            Length4: 42.5,
            ExternalLength4: 16,
            OuterDiameter4: 0,
            OuterDiameterLength4: 0,
            ConnectionType3: 32,
            Diameter3: 12,
            Diameter3Description: '12',
            Length3: 42.5,
            ExternalLength3: 16,
            OuterDiameter3: 0,
            OuterDiameterLength3: 0,
            ConnectionType2: 32,
            Diameter2: 18,
            Diameter2Description: '18',
            Length2: 17,
            ExternalLength2: 20,
            OuterDiameter2: 0,
            OuterDiameterLength2: 0,
            ConnectionType1: 32,
            Diameter1: 18,
            Diameter1Description: '18',
            Length1: 17,
            ExternalLength1: 20,
            OuterDiameter1: 0,
            OuterDiameterLength1: 0,
            BodyOuterDiameter: 0,
            InsulationThickness: 0,
            ArticleProviderName: 'SANHA GmbH & Co. KG',
            GTIN: '4021343334818',
            ManufacturerArtNo: '1241801812',
            ManufacturerUrl:
              'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
            Runner: 0,
            Source: 0,
            Subcategory: 'STANDARD',
            Type: 'Cross F/F/F/F',
            Language: 'EN-EN',
            ProductSeries: 'FFFF',
            NormId: 0
          }
        }
      },
      binaries: {
        ModelGeometryTrimBim: {
          type: 'TrimBim geometry',
          description: 'TrimBim geometry generated with Stabiplan Content',
          fileName:
            'd75a6747-d16f-4b79-ab0a-28d1ca9d1fad_ModelGeometryTrimBim.trb8',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/d75a6747-d16f-4b79-ab0a-28d1ca9d1fad/ModelGeometryTrimBim',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/d75a6747-d16f-4b79-ab0a-28d1ca9d1fad/ModelGeometryTrimBim'
        }
      }
    },
    {
      id: '45c608cb-29d1-4322-8901-4b69dc538b4b',
      attributeSets: {
        item: {
          data: {
            name: 'Cross F/F/F/F 22-22-12-12',
            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
            usage: 'Piping',
            category: 'DOUBLETEE',
            subcategory: 'STANDARD'
          }
        },
        catalogArticle: {
          data: {
            Angle3: 90,
            Angle4: -90,
            ZAngle3: 0,
            ZAngle4: 0,
            ConnectionType4: 32,
            Diameter4: 12,
            Diameter4Description: '12',
            Length4: 42.5,
            ExternalLength4: 16,
            OuterDiameter4: 0,
            OuterDiameterLength4: 0,
            ConnectionType3: 32,
            Diameter3: 12,
            Diameter3Description: '12',
            Length3: 42.5,
            ExternalLength3: 16,
            OuterDiameter3: 0,
            OuterDiameterLength3: 0,
            ConnectionType2: 32,
            Diameter2: 22,
            Diameter2Description: '22',
            Length2: 11,
            ExternalLength2: 24,
            OuterDiameter2: 0,
            OuterDiameterLength2: 0,
            ConnectionType1: 32,
            Diameter1: 22,
            Diameter1Description: '22',
            Length1: 11,
            ExternalLength1: 24,
            OuterDiameter1: 0,
            OuterDiameterLength1: 0,
            BodyOuterDiameter: 0,
            InsulationThickness: 0,
            ArticleProviderName: 'SANHA GmbH & Co. KG',
            GTIN: '4021343334832',
            ManufacturerArtNo: '1241802212',
            ManufacturerUrl:
              'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
            Runner: 0,
            Source: 0,
            Subcategory: 'STANDARD',
            Type: 'Cross F/F/F/F',
            Language: 'EN-EN',
            ProductSeries: 'FFFF',
            NormId: 0
          }
        }
      },
      binaries: {
        ModelGeometryTrimBim: {
          type: 'TrimBim geometry',
          description: 'TrimBim geometry generated with Stabiplan Content',
          fileName:
            '45c608cb-29d1-4322-8901-4b69dc538b4b_ModelGeometryTrimBim.trb8',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/45c608cb-29d1-4322-8901-4b69dc538b4b/ModelGeometryTrimBim',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/45c608cb-29d1-4322-8901-4b69dc538b4b/ModelGeometryTrimBim'
        }
      }
    },
    {
      id: 'fd689278-756f-4ad1-b54e-fb915a3c5b7b',
      attributeSets: {
        item: {
          data: {
            name: 'Cross Distributor F/F/F/F 15-15-15-15',
            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
            usage: 'Piping',
            category: 'DOUBLETEE',
            subcategory: 'STANDARD'
          }
        },
        catalogArticle: {
          data: {
            Angle3: 90,
            Angle4: -90,
            ZAngle3: 0,
            ZAngle4: 0,
            ConnectionType4: 32,
            Diameter4: 15,
            Diameter4Description: '15',
            Length4: 16,
            ExternalLength4: 18,
            OuterDiameter4: 0,
            OuterDiameterLength4: 0,
            ConnectionType3: 32,
            Diameter3: 15,
            Diameter3Description: '15',
            Length3: 16,
            ExternalLength3: 18,
            OuterDiameter3: 0,
            OuterDiameterLength3: 0,
            ConnectionType2: 32,
            Diameter2: 15,
            Diameter2Description: '15',
            Length2: 16,
            ExternalLength2: 18,
            OuterDiameter2: 0,
            OuterDiameterLength2: 0,
            ConnectionType1: 32,
            Diameter1: 15,
            Diameter1Description: '15',
            Length1: 16,
            ExternalLength1: 18,
            OuterDiameter1: 0,
            OuterDiameterLength1: 0,
            BodyOuterDiameter: 0,
            InsulationThickness: 0,
            ArticleProviderName: 'SANHA GmbH & Co. KG',
            GTIN: '4021343412424',
            ManufacturerArtNo: '12418115.1',
            ManufacturerUrl:
              'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
            Runner: 0,
            Source: 0,
            Subcategory: 'STANDARD',
            Type: 'Cross Distributor F/F/F/F',
            Language: 'EN-EN',
            ProductSeries: 'Cross Distributor',
            NormId: 0
          }
        }
      },
      binaries: {
        ModelGeometryTrimBim: {
          type: 'TrimBim geometry',
          description: 'TrimBim geometry generated with Stabiplan Content',
          fileName:
            'fd689278-756f-4ad1-b54e-fb915a3c5b7b_ModelGeometryTrimBim.trb8',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/fd689278-756f-4ad1-b54e-fb915a3c5b7b/ModelGeometryTrimBim',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/fd689278-756f-4ad1-b54e-fb915a3c5b7b/ModelGeometryTrimBim'
        }
      }
    },
    {
      id: '2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b',
      attributeSets: {
        item: {
          data: {
            name: 'Cross F/F/F/F 18-18-15-15',
            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
            usage: 'Piping',
            category: 'DOUBLETEE',
            subcategory: 'STANDARD'
          }
        },
        catalogArticle: {
          data: {
            Angle3: 90,
            Angle4: -90,
            ZAngle3: 0,
            ZAngle4: 0,
            ConnectionType4: 32,
            Diameter4: 15,
            Diameter4Description: '15',
            Length4: 42.5,
            ExternalLength4: 18,
            OuterDiameter4: 0,
            OuterDiameterLength4: 0,
            ConnectionType3: 32,
            Diameter3: 15,
            Diameter3Description: '15',
            Length3: 42.5,
            ExternalLength3: 18,
            OuterDiameter3: 0,
            OuterDiameterLength3: 0,
            ConnectionType2: 32,
            Diameter2: 18,
            Diameter2Description: '18',
            Length2: 16,
            ExternalLength2: 20,
            OuterDiameter2: 0,
            OuterDiameterLength2: 0,
            ConnectionType1: 32,
            Diameter1: 18,
            Diameter1Description: '18',
            Length1: 16,
            ExternalLength1: 20,
            OuterDiameter1: 0,
            OuterDiameterLength1: 0,
            BodyOuterDiameter: 0,
            InsulationThickness: 0,
            ArticleProviderName: 'SANHA GmbH & Co. KG',
            GTIN: '4021343334825',
            ManufacturerArtNo: '1241801815',
            ManufacturerUrl:
              'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
            Runner: 0,
            Source: 0,
            Subcategory: 'STANDARD',
            Type: 'Cross F/F/F/F',
            Language: 'EN-EN',
            ProductSeries: 'FFFF',
            NormId: 0
          }
        }
      },
      binaries: {
        ModelGeometryTrimBim: {
          type: 'TrimBim geometry',
          description: 'TrimBim geometry generated with Stabiplan Content',
          fileName:
            '2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b_ModelGeometryTrimBim.trb8',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b/ModelGeometryTrimBim',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b/ModelGeometryTrimBim'
        }
      }
    },
    {
      id: 'd4ff3c35-d0f8-401e-9833-9020366c0d5f',
      attributeSets: {
        item: {
          data: {
            name: 'Cross Distributor F/F/F/F 22-22-15-15',
            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
            usage: 'Piping',
            category: 'DOUBLETEE',
            subcategory: 'STANDARD'
          }
        },
        catalogArticle: {
          data: {
            Angle3: 90,
            Angle4: -90,
            ZAngle3: 0,
            ZAngle4: 0,
            ConnectionType4: 32,
            Diameter4: 15,
            Diameter4Description: '15',
            Length4: 16,
            ExternalLength4: 18,
            OuterDiameter4: 0,
            OuterDiameterLength4: 0,
            ConnectionType3: 32,
            Diameter3: 15,
            Diameter3Description: '15',
            Length3: 16,
            ExternalLength3: 18,
            OuterDiameter3: 0,
            OuterDiameterLength3: 0,
            ConnectionType2: 32,
            Diameter2: 22,
            Diameter2Description: '22',
            Length2: 16,
            ExternalLength2: 24,
            OuterDiameter2: 0,
            OuterDiameterLength2: 0,
            ConnectionType1: 32,
            Diameter1: 22,
            Diameter1Description: '22',
            Length1: 16,
            ExternalLength1: 24,
            OuterDiameter1: 0,
            OuterDiameterLength1: 0,
            BodyOuterDiameter: 0,
            InsulationThickness: 0,
            ArticleProviderName: 'SANHA GmbH & Co. KG',
            GTIN: '4021343412448',
            ManufacturerArtNo: '1241812215.1',
            ManufacturerUrl:
              'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
            Runner: 0,
            Source: 0,
            Subcategory: 'STANDARD',
            Type: 'Cross Distributor F/F/F/F',
            Language: 'EN-EN',
            ProductSeries: 'Cross Distributor',
            NormId: 0
          }
        }
      },
      binaries: {
        ModelGeometryTrimBim: {
          type: 'TrimBim geometry',
          description: 'TrimBim geometry generated with Stabiplan Content',
          fileName:
            'd4ff3c35-d0f8-401e-9833-9020366c0d5f_ModelGeometryTrimBim.trb8',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/d4ff3c35-d0f8-401e-9833-9020366c0d5f/ModelGeometryTrimBim',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/d4ff3c35-d0f8-401e-9833-9020366c0d5f/ModelGeometryTrimBim'
        }
      }
    },
    {
      id: 'aa60a0f5-379a-40b6-8beb-3b9f826a03f1',
      attributeSets: {
        item: {
          data: {
            name: 'Cross F/F/F/F 15-15-15-15',
            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
            usage: 'Piping',
            category: 'DOUBLETEE',
            subcategory: 'STANDARD'
          }
        },
        catalogArticle: {
          data: {
            Angle3: 90,
            Angle4: -90,
            ZAngle3: 0,
            ZAngle4: 0,
            ConnectionType4: 32,
            Diameter4: 15,
            Diameter4Description: '15',
            Length4: 42.5,
            ExternalLength4: 18,
            OuterDiameter4: 0,
            OuterDiameterLength4: 0,
            ConnectionType3: 32,
            Diameter3: 15,
            Diameter3Description: '15',
            Length3: 42.5,
            ExternalLength3: 18,
            OuterDiameter3: 0,
            OuterDiameterLength3: 0,
            ConnectionType2: 32,
            Diameter2: 15,
            Diameter2Description: '15',
            Length2: 18,
            ExternalLength2: 18,
            OuterDiameter2: 0,
            OuterDiameterLength2: 0,
            ConnectionType1: 32,
            Diameter1: 15,
            Diameter1Description: '15',
            Length1: 18,
            ExternalLength1: 18,
            OuterDiameter1: 0,
            OuterDiameterLength1: 0,
            BodyOuterDiameter: 0,
            InsulationThickness: 0,
            ArticleProviderName: 'SANHA GmbH & Co. KG',
            GTIN: '4021343334795',
            ManufacturerArtNo: '12418015',
            ManufacturerUrl:
              'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
            Runner: 0,
            Source: 0,
            Subcategory: 'STANDARD',
            Type: 'Cross F/F/F/F',
            Language: 'EN-EN',
            ProductSeries: 'FFFF',
            NormId: 0
          }
        }
      },
      binaries: {
        ModelGeometryTrimBim: {
          type: 'TrimBim geometry',
          description: 'TrimBim geometry generated with Stabiplan Content',
          fileName:
            'aa60a0f5-379a-40b6-8beb-3b9f826a03f1_ModelGeometryTrimBim.trb8',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/aa60a0f5-379a-40b6-8beb-3b9f826a03f1/ModelGeometryTrimBim',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/aa60a0f5-379a-40b6-8beb-3b9f826a03f1/ModelGeometryTrimBim'
        }
      }
    },
    {
      id: '82929670-4e5d-407b-8e1f-adbaffed5552',
      attributeSets: {
        item: {
          data: {
            name: 'Cross Distributor F/F/F/F 28-28-15-15',
            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
            usage: 'Piping',
            category: 'DOUBLETEE',
            subcategory: 'STANDARD'
          }
        },
        catalogArticle: {
          data: {
            Angle3: 90,
            Angle4: -90,
            ZAngle3: 0,
            ZAngle4: 0,
            ConnectionType4: 32,
            Diameter4: 15,
            Diameter4Description: '15',
            Length4: 16,
            ExternalLength4: 18,
            OuterDiameter4: 0,
            OuterDiameterLength4: 0,
            ConnectionType3: 32,
            Diameter3: 15,
            Diameter3Description: '15',
            Length3: 16,
            ExternalLength3: 18,
            OuterDiameter3: 0,
            OuterDiameterLength3: 0,
            ConnectionType2: 32,
            Diameter2: 28,
            Diameter2Description: '28',
            Length2: 19,
            ExternalLength2: 27,
            OuterDiameter2: 0,
            OuterDiameterLength2: 0,
            ConnectionType1: 32,
            Diameter1: 28,
            Diameter1Description: '28',
            Length1: 19,
            ExternalLength1: 27,
            OuterDiameter1: 0,
            OuterDiameterLength1: 0,
            BodyOuterDiameter: 0,
            InsulationThickness: 0,
            ArticleProviderName: 'SANHA GmbH & Co. KG',
            GTIN: '4021343412455',
            ManufacturerArtNo: '1241812815.1',
            ManufacturerUrl:
              'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
            Runner: 0,
            Source: 0,
            Subcategory: 'STANDARD',
            Type: 'Cross Distributor F/F/F/F',
            Language: 'EN-EN',
            ProductSeries: 'Cross Distributor',
            NormId: 0
          }
        }
      },
      binaries: {
        ModelGeometryTrimBim: {
          type: 'TrimBim geometry',
          description: 'TrimBim geometry generated with Stabiplan Content',
          fileName:
            '82929670-4e5d-407b-8e1f-adbaffed5552_ModelGeometryTrimBim.trb8',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/82929670-4e5d-407b-8e1f-adbaffed5552/ModelGeometryTrimBim',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/82929670-4e5d-407b-8e1f-adbaffed5552/ModelGeometryTrimBim'
        }
      }
    },
    {
      id: 'a12c7bb1-33e5-4c7c-a37a-baeb1d800e85',
      attributeSets: {
        item: {
          data: {
            name: 'Cross F/F/F/F 22-22-15-15',
            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
            usage: 'Piping',
            category: 'DOUBLETEE',
            subcategory: 'STANDARD'
          }
        },
        catalogArticle: {
          data: {
            Angle3: 90,
            Angle4: -90,
            ZAngle3: 0,
            ZAngle4: 0,
            ConnectionType4: 32,
            Diameter4: 15,
            Diameter4Description: '15',
            Length4: 42.5,
            ExternalLength4: 18,
            OuterDiameter4: 0,
            OuterDiameterLength4: 0,
            ConnectionType3: 32,
            Diameter3: 15,
            Diameter3Description: '15',
            Length3: 42.5,
            ExternalLength3: 18,
            OuterDiameter3: 0,
            OuterDiameterLength3: 0,
            ConnectionType2: 32,
            Diameter2: 22,
            Diameter2Description: '22',
            Length2: 16,
            ExternalLength2: 24,
            OuterDiameter2: 0,
            OuterDiameterLength2: 0,
            ConnectionType1: 32,
            Diameter1: 22,
            Diameter1Description: '22',
            Length1: 16,
            ExternalLength1: 24,
            OuterDiameter1: 0,
            OuterDiameterLength1: 0,
            BodyOuterDiameter: 0,
            InsulationThickness: 0,
            ArticleProviderName: 'SANHA GmbH & Co. KG',
            GTIN: '4021343334849',
            ManufacturerArtNo: '1241802215',
            ManufacturerUrl:
              'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
            Runner: 0,
            Source: 0,
            Subcategory: 'STANDARD',
            Type: 'Cross F/F/F/F',
            Language: 'EN-EN',
            ProductSeries: 'FFFF',
            NormId: 0
          }
        }
      },
      binaries: {
        ModelGeometryTrimBim: {
          type: 'TrimBim geometry',
          description: 'TrimBim geometry generated with Stabiplan Content',
          fileName:
            'a12c7bb1-33e5-4c7c-a37a-baeb1d800e85_ModelGeometryTrimBim.trb8',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/a12c7bb1-33e5-4c7c-a37a-baeb1d800e85/ModelGeometryTrimBim',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/a12c7bb1-33e5-4c7c-a37a-baeb1d800e85/ModelGeometryTrimBim'
        }
      }
    },
    {
      id: '18b98f3f-5953-44fb-9acc-2f0236d64966',
      attributeSets: {
        item: {
          data: {
            name: 'Cross F/F/F/F 15-15-12-12',
            manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
            productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
            sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
            usage: 'Piping',
            category: 'DOUBLETEE',
            subcategory: 'STANDARD'
          }
        },
        catalogArticle: {
          data: {
            Angle3: 90,
            Angle4: -90,
            ZAngle3: 0,
            ZAngle4: 0,
            ConnectionType4: 32,
            Diameter4: 12,
            Diameter4Description: '12',
            Length4: 42.5,
            ExternalLength4: 16,
            OuterDiameter4: 0,
            OuterDiameterLength4: 0,
            ConnectionType3: 32,
            Diameter3: 12,
            Diameter3Description: '12',
            Length3: 42.5,
            ExternalLength3: 16,
            OuterDiameter3: 0,
            OuterDiameterLength3: 0,
            ConnectionType2: 32,
            Diameter2: 15,
            Diameter2Description: '15',
            Length2: 17,
            ExternalLength2: 18,
            OuterDiameter2: 0,
            OuterDiameterLength2: 0,
            ConnectionType1: 32,
            Diameter1: 15,
            Diameter1Description: '15',
            Length1: 17,
            ExternalLength1: 18,
            OuterDiameter1: 0,
            OuterDiameterLength1: 0,
            BodyOuterDiameter: 0,
            InsulationThickness: 0,
            ArticleProviderName: 'SANHA GmbH & Co. KG',
            GTIN: '4021343334801',
            ManufacturerArtNo: '1241801512',
            ManufacturerUrl:
              'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
            Runner: 0,
            Source: 0,
            Subcategory: 'STANDARD',
            Type: 'Cross F/F/F/F',
            Language: 'EN-EN',
            ProductSeries: 'FFFF',
            NormId: 0
          }
        }
      },
      binaries: {
        ModelGeometryTrimBim: {
          type: 'TrimBim geometry',
          description: 'TrimBim geometry generated with Stabiplan Content',
          fileName:
            '18b98f3f-5953-44fb-9acc-2f0236d64966_ModelGeometryTrimBim.trb8',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/18b98f3f-5953-44fb-9acc-2f0236d64966/ModelGeometryTrimBim',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/18b98f3f-5953-44fb-9acc-2f0236d64966/ModelGeometryTrimBim'
        }
      }
    }
  ];

  static get dataQueryResultWithoutDiam1Properties() {
    // returns an incomplete request; the last sheet misses Diameter1 and Diameter1Description properties
    return [
      ...this.doubleTeeList,
      {
        ...this.incompletDoubleTeeDiameters28And18,
        attributeSets: {
          ...this.incompletDoubleTeeDiameters28And18.attributeSets,
          catalogArticle: {
            ...this.incompletDoubleTeeDiameters28And18.attributeSets
              .catalogArticle,
            data: {
              ...this.incompletDoubleTeeDiameters28And18.attributeSets
                .catalogArticle.data,
              Diameter2: 28,
              Diameter2Description: '28'
            }
          }
        }
      },
      this.incompletDoubleTeeDiameters22And18
    ];
  }

  static get dataQueryResultWithoutDiam2Properties() {
    // returns an incomplete request; the sheet before the last misses Diameter2 and Diameter2Description properties
    return [
      // TO_DO_RAI
      // ...this.doubleTeeList,
      ...this.dataQuery,
      this.incompletDoubleTeeDiameters28And18,
      {
        ...this.incompletDoubleTeeDiameters22And18,
        attributeSets: {
          ...this.incompletDoubleTeeDiameters22And18.attributeSets,
          catalogArticle: {
            ...this.incompletDoubleTeeDiameters22And18.attributeSets
              .catalogArticle,
            data: {
              ...this.incompletDoubleTeeDiameters22And18.attributeSets
                .catalogArticle.data,
              Diameter1: 22,
              Diameter1Description: '22'
            }
          }
        }
      }
    ];
  }

  private static readonly roundEndpicedDiam16 = {
    id: 'cbc06150-3e39-43f2-b3bf-bb90dacf8f26',
    attributeSets: {
      item: {
        data: {
          name: 'Cover 16',
          manufacturer: 'ad53b956-e402-4287-88a6-fd3e39f28e9c',
          productLine: 'aaff56db-106d-4449-9b97-4131d94db27c',
          sheet: '2c7372f9-f058-4e82-8185-2d1db782bfd2',
          usage: 'Piping',
          category: 'ENDPIECE',
          subcategory: 'ROUNDED'
        }
      },
      catalogArticle: {
        data: {
          Diameter1Description: '16',
          Diameter1: 16,
          Length2: 15,
          Length3: 0,
          ConnectionType1: 15,
          Length1: 0,
          ExternalLength1: 11,
          OuterDiameter1: 0,
          OuterDiameterLength1: 0,
          BodyOuterDiameter: 0,
          InsulationThickness: 0,
          ArticleProviderName: 'Unspecified',
          Runner: 0,
          Source: 0,
          Subcategory: 'ROUNDED',
          Type: 'Cover',
          Language: 'EN-EN',
          ProductSeries: '1M',
          NormId: 0
        }
      }
    },
    binaries: {
      ModelGeometryTrimBim: {
        type: 'TrimBim geometry',
        description: 'TrimBim geometry generated with Stabiplan Content',
        fileName:
          'cbc06150-3e39-43f2-b3bf-bb90dacf8f26_ModelGeometryTrimBim.trb8',
        mimeType: 'application/octet-stream',
        url:
          'https://topaz-stg.mepdevops.com/v1.0/binaries/cbc06150-3e39-43f2-b3bf-bb90dacf8f26/ModelGeometryTrimBim',
        permanentUrl:
          'https://topaz-stg.mepdevops.com/v1.0/binaries/cbc06150-3e39-43f2-b3bf-bb90dacf8f26/ModelGeometryTrimBim'
      }
    }
  };

  private static readonly incompletDoubleTeeDiameters28And18 = {
    // Without Diameter2 and Diameter2Description properties
    id: 'f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e',
    attributeSets: {
      item: {
        data: {
          name: 'Cross Distributor F/F/F/F 28-28-18-18',
          manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
          productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
          sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
          usage: 'Piping',
          category: 'DOUBLETEE',
          subcategory: 'STANDARD'
        }
      },
      catalogArticle: {
        data: {
          Angle3: 90,
          Angle4: -90,
          ZAngle3: 0,
          ZAngle4: 0,
          ConnectionType4: 32,
          Diameter4: 18,
          Diameter4Description: '18',
          Length4: 16,
          ExternalLength4: 20,
          OuterDiameter4: 0,
          OuterDiameterLength4: 0,
          ConnectionType3: 32,
          Diameter3: 18,
          Diameter3Description: '18',
          Length3: 16,
          ExternalLength3: 20,
          OuterDiameter3: 0,
          OuterDiameterLength3: 0,
          ConnectionType2: 32,
          Length2: 19,
          ExternalLength2: 27,
          OuterDiameter2: 0,
          OuterDiameterLength2: 0,
          ConnectionType1: 32,
          Diameter1: 28,
          Diameter1Description: '28',
          Length1: 19,
          ExternalLength1: 27,
          OuterDiameter1: 0,
          OuterDiameterLength1: 0,
          BodyOuterDiameter: 0,
          InsulationThickness: 0,
          ArticleProviderName: 'SANHA GmbH & Co. KG',
          GTIN: '4021343412462',
          ManufacturerArtNo: '1241812818.1',
          ManufacturerUrl:
            'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
          Runner: 0,
          Source: 0,
          Subcategory: 'STANDARD',
          Type: 'Cross Distributor F/F/F/F',
          Language: 'EN-EN',
          ProductSeries: 'Cross Distributor',
          NormId: 0
        }
      }
    },
    binaries: {
      ModelGeometryTrimBim: {
        type: 'TrimBim geometry',
        description: 'TrimBim geometry generated with Stabiplan Content',
        fileName:
          'f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e_ModelGeometryTrimBim.trb8',
        mimeType: 'application/octet-stream',
        url:
          'https://topaz-stg.mepdevops.com/v1.0/binaries/f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e/ModelGeometryTrimBim',
        permanentUrl:
          'https://topaz-stg.mepdevops.com/v1.0/binaries/f5c72e4a-7c7a-4f30-8eeb-34a48f72f17e/ModelGeometryTrimBim'
      }
    }
  };

  private static readonly doubleTeeDiameters28And18 = {
    ...PropertiesTableComponentMocks.incompletDoubleTeeDiameters28And18,
    attributeSets: {
      ...PropertiesTableComponentMocks.incompletDoubleTeeDiameters28And18
        .attributeSets,
      catalogArticle: {
        ...PropertiesTableComponentMocks.incompletDoubleTeeDiameters28And18
          .attributeSets.catalogArticle,
        data: {
          ...PropertiesTableComponentMocks.incompletDoubleTeeDiameters28And18
            .attributeSets.catalogArticle.data,
          Diameter2: 28,
          Diameter2Description: '28'
        }
      }
    }
  };

  private static readonly incompletDoubleTeeDiameters22And18 = {
    // Without Diameter1 and Diameter1Description properties
    id: 'c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78',
    attributeSets: {
      item: {
        data: {
          name: 'Cross Distributor F/F/F/F 22-22-18-18',
          manufacturer: 'a51fb1b0-3b93-40e5-8aca-9196e1273816',
          productLine: '431d0a82-6c5e-444c-bc42-99d6f2f9d0bf',
          sheet: 'd8ad9697-b742-4e8d-9d0f-1ce61a969818',
          usage: 'Piping',
          category: 'DOUBLETEE',
          subcategory: 'STANDARD'
        }
      },
      catalogArticle: {
        data: {
          Angle3: 90,
          Angle4: -90,
          ZAngle3: 0,
          ZAngle4: 0,
          ConnectionType4: 32,
          Diameter4: 18,
          Diameter4Description: '18',
          Length4: 16,
          ExternalLength4: 20,
          OuterDiameter4: 0,
          OuterDiameterLength4: 0,
          ConnectionType3: 32,
          Diameter3: 18,
          Diameter3Description: '18',
          Length3: 16,
          ExternalLength3: 20,
          OuterDiameter3: 0,
          OuterDiameterLength3: 0,
          ConnectionType2: 32,
          Diameter2: 22,
          Diameter2Description: '22',
          Length2: 16,
          ExternalLength2: 24,
          OuterDiameter2: 0,
          OuterDiameterLength2: 0,
          ConnectionType1: 32,
          Length1: 16,
          ExternalLength1: 24,
          OuterDiameter1: 0,
          OuterDiameterLength1: 0,
          BodyOuterDiameter: 0,
          InsulationThickness: 0,
          ArticleProviderName: 'SANHA GmbH & Co. KG',
          GTIN: '4021343411021',
          ManufacturerArtNo: '1241812218.1',
          ManufacturerUrl:
            'https://www.sanha.com/nl/about-sanha/downloads/brochures/',
          Runner: 0,
          Source: 0,
          Subcategory: 'STANDARD',
          Type: 'Cross Distributor F/F/F/F',
          Language: 'EN-EN',
          ProductSeries: 'Cross Distributor',
          NormId: 0
        }
      }
    },
    binaries: {
      ModelGeometryTrimBim: {
        type: 'TrimBim geometry',
        description: 'TrimBim geometry generated with Stabiplan Content',
        fileName:
          'c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78_ModelGeometryTrimBim.trb8',
        mimeType: 'application/octet-stream',
        url:
          'https://topaz-stg.mepdevops.com/v1.0/binaries/c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78/ModelGeometryTrimBim',
        permanentUrl:
          'https://topaz-stg.mepdevops.com/v1.0/binaries/c04c2ea7-ff3c-4f75-8b66-a16fe1a79c78/ModelGeometryTrimBim'
      }
    }
  };

  private static readonly doubleTeeList = [
    {
      ...PropertiesTableComponentMocks.doubleTeeDiameters28And18,
      id: 'e9974939-be09-4eac-a9d2-7c7c16e07c90',
      attributeSets: {
        item: {
          data: {
            name: 'Cross Distributor F/F/F/F 18-18-15-15'
          }
        },
        catalogArticle: {
          data: {
            Diameter4: 15,
            Diameter4Description: '15',
            ExternalLength4: 18,
            Diameter3: 15,
            Diameter3Description: '15',
            ExternalLength3: 18,
            Diameter2: 18,
            Diameter2Description: '18',
            Length2: 16,
            ExternalLength2: 20,
            Diameter1: 18,
            Diameter1Description: '18',
            Length1: 16,
            ExternalLength1: 20,
            GTIN: '4021343412431',
            ManufacturerArtNo: '1241811815.1'
          }
        }
      },
      binaries: {
        ModelGeometryTrimBim: {
          fileName:
            'e9974939-be09-4eac-a9d2-7c7c16e07c90_ModelGeometryTrimBim.trb8',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/e9974939-be09-4eac-a9d2-7c7c16e07c90/ModelGeometryTrimBim',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/e9974939-be09-4eac-a9d2-7c7c16e07c90/ModelGeometryTrimBim'
        }
      }
    },
    {
      ...PropertiesTableComponentMocks.doubleTeeDiameters28And18,
      id: 'd75a6747-d16f-4b79-ab0a-28d1ca9d1fad',
      attributeSets: {
        item: {
          data: {
            name: 'Cross F/F/F/F 18-18-12-12'
          }
        },
        catalogArticle: {
          data: {
            Diameter4: 12,
            Diameter4Description: '12',
            Length4: 42.5,
            ExternalLength4: 16,
            Diameter3: 12,
            Diameter3Description: '12',
            Length3: 42.5,
            ExternalLength3: 16,
            Diameter2: 18,
            Diameter2Description: '18',
            Length2: 17,
            ExternalLength2: 20,
            Diameter1: 18,
            Diameter1Description: '18',
            Length1: 17,
            ExternalLength1: 20,
            GTIN: '4021343334818',
            ManufacturerArtNo: '1241801812'
          }
        }
      },
      binaries: {
        ModelGeometryTrimBim: {
          fileName:
            'd75a6747-d16f-4b79-ab0a-28d1ca9d1fad_ModelGeometryTrimBim.trb8',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/d75a6747-d16f-4b79-ab0a-28d1ca9d1fad/ModelGeometryTrimBim',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/d75a6747-d16f-4b79-ab0a-28d1ca9d1fad/ModelGeometryTrimBim'
        }
      }
    },
    {
      ...PropertiesTableComponentMocks.doubleTeeDiameters28And18,
      id: '45c608cb-29d1-4322-8901-4b69dc538b4b',
      attributeSets: {
        item: {
          data: {
            name: 'Cross F/F/F/F 22-22-12-12'
          }
        },
        catalogArticle: {
          data: {
            Diameter4: 12,
            Diameter4Description: '12',
            Length4: 42.5,
            ExternalLength4: 16,
            Diameter3: 12,
            Diameter3Description: '12',
            Length3: 42.5,
            ExternalLength3: 16,
            Diameter2: 22,
            Diameter2Description: '22',
            Length2: 11,
            ExternalLength2: 24,
            Diameter1: 22,
            Diameter1Description: '22',
            Length1: 11,
            ExternalLength1: 24,
            OuterDiameter1: 0,
            GTIN: '4021343334832',
            ManufacturerArtNo: '1241802212'
          }
        }
      },
      binaries: {
        ModelGeometryTrimBim: {
          fileName:
            '45c608cb-29d1-4322-8901-4b69dc538b4b_ModelGeometryTrimBim.trb8',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/45c608cb-29d1-4322-8901-4b69dc538b4b/ModelGeometryTrimBim',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/45c608cb-29d1-4322-8901-4b69dc538b4b/ModelGeometryTrimBim'
        }
      }
    },
    {
      ...PropertiesTableComponentMocks.doubleTeeDiameters28And18,
      id: 'fd689278-756f-4ad1-b54e-fb915a3c5b7b',
      attributeSets: {
        item: {
          data: {
            name: 'Cross Distributor F/F/F/F 15-15-15-15'
          }
        },
        catalogArticle: {
          data: {
            Diameter4: 15,
            Diameter4Description: '15',
            ExternalLength4: 18,
            Diameter3: 15,
            Diameter3Description: '15',
            ExternalLength3: 18,
            Diameter2: 15,
            Diameter2Description: '15',
            Length2: 16,
            ExternalLength2: 18,
            Diameter1: 15,
            Diameter1Description: '15',
            Length1: 16,
            ExternalLength1: 18,
            GTIN: '4021343412424',
            ManufacturerArtNo: '12418115.1'
          }
        }
      },
      binaries: {
        ModelGeometryTrimBim: {
          fileName:
            'fd689278-756f-4ad1-b54e-fb915a3c5b7b_ModelGeometryTrimBim.trb8',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/fd689278-756f-4ad1-b54e-fb915a3c5b7b/ModelGeometryTrimBim',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/fd689278-756f-4ad1-b54e-fb915a3c5b7b/ModelGeometryTrimBim'
        }
      }
    },
    {
      ...PropertiesTableComponentMocks.doubleTeeDiameters28And18,
      id: '2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b',
      attributeSets: {
        item: {
          data: {
            name: 'Cross F/F/F/F 18-18-15-15'
          }
        },
        catalogArticle: {
          data: {
            Diameter4: 15,
            Diameter4Description: '15',
            Length4: 42.5,
            ExternalLength4: 18,
            Diameter3: 15,
            Diameter3Description: '15',
            Length3: 42.5,
            ExternalLength3: 18,
            Diameter2: 18,
            Diameter2Description: '18',
            Length2: 16,
            ExternalLength2: 20,
            Diameter1: 18,
            Diameter1Description: '18',
            Length1: 16,
            ExternalLength1: 20,
            GTIN: '4021343334825',
            ManufacturerArtNo: '1241801815'
          }
        }
      },
      binaries: {
        ModelGeometryTrimBim: {
          fileName:
            '2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b_ModelGeometryTrimBim.trb8',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b/ModelGeometryTrimBim',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/2fb8e3ab-65fc-49ab-b9f7-6e3fef94e25b/ModelGeometryTrimBim'
        }
      }
    },
    {
      ...PropertiesTableComponentMocks.doubleTeeDiameters28And18,
      id: 'd4ff3c35-d0f8-401e-9833-9020366c0d5f',
      attributeSets: {
        item: {
          data: {
            name: 'Cross Distributor F/F/F/F 22-22-15-15'
          }
        },
        catalogArticle: {
          data: {
            Diameter4: 15,
            Diameter4Description: '15',
            ExternalLength4: 18,
            Diameter3: 15,
            Diameter3Description: '15',
            ExternalLength3: 18,
            Diameter2: 22,
            Diameter2Description: '22',
            Length2: 16,
            ExternalLength2: 24,
            Diameter1: 22,
            Diameter1Description: '22',
            Length1: 16,
            ExternalLength1: 24,
            GTIN: '4021343412448',
            ManufacturerArtNo: '1241812215.1'
          }
        }
      },
      binaries: {
        ModelGeometryTrimBim: {
          fileName:
            'd4ff3c35-d0f8-401e-9833-9020366c0d5f_ModelGeometryTrimBim.trb8',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/d4ff3c35-d0f8-401e-9833-9020366c0d5f/ModelGeometryTrimBim',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/d4ff3c35-d0f8-401e-9833-9020366c0d5f/ModelGeometryTrimBim'
        }
      }
    },
    {
      ...PropertiesTableComponentMocks.doubleTeeDiameters28And18,
      id: 'aa60a0f5-379a-40b6-8beb-3b9f826a03f1',
      attributeSets: {
        item: {
          data: {
            name: 'Cross F/F/F/F 15-15-15-15'
          }
        },
        catalogArticle: {
          data: {
            Diameter4: 15,
            Diameter4Description: '15',
            Length4: 42.5,
            ExternalLength4: 18,
            Diameter3: 15,
            Diameter3Description: '15',
            Length3: 42.5,
            ExternalLength3: 18,
            Diameter2: 15,
            Diameter2Description: '15',
            Length2: 18,
            ExternalLength2: 18,
            Diameter1: 15,
            Diameter1Description: '15',
            Length1: 18,
            ExternalLength1: 18,
            GTIN: '4021343334795',
            ManufacturerArtNo: '12418015'
          }
        }
      },
      binaries: {
        ModelGeometryTrimBim: {
          fileName:
            'aa60a0f5-379a-40b6-8beb-3b9f826a03f1_ModelGeometryTrimBim.trb8',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/aa60a0f5-379a-40b6-8beb-3b9f826a03f1/ModelGeometryTrimBim',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/aa60a0f5-379a-40b6-8beb-3b9f826a03f1/ModelGeometryTrimBim'
        }
      }
    },
    {
      ...PropertiesTableComponentMocks.doubleTeeDiameters28And18,
      id: '82929670-4e5d-407b-8e1f-adbaffed5552',
      attributeSets: {
        item: {
          data: {
            name: 'Cross Distributor F/F/F/F 28-28-15-15'
          }
        },
        catalogArticle: {
          data: {
            Diameter4: 15,
            Diameter4Description: '15',
            ExternalLength4: 18,
            Diameter3: 15,
            Diameter3Description: '15',
            ExternalLength3: 18,
            GTIN: '4021343412455',
            ManufacturerArtNo: '1241812815.1'
          }
        }
      },
      binaries: {
        ModelGeometryTrimBim: {
          fileName:
            '82929670-4e5d-407b-8e1f-adbaffed5552_ModelGeometryTrimBim.trb8',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/82929670-4e5d-407b-8e1f-adbaffed5552/ModelGeometryTrimBim',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/82929670-4e5d-407b-8e1f-adbaffed5552/ModelGeometryTrimBim'
        }
      }
    },
    {
      ...PropertiesTableComponentMocks.doubleTeeDiameters28And18,
      id: 'a12c7bb1-33e5-4c7c-a37a-baeb1d800e85',
      attributeSets: {
        item: {
          data: {
            name: 'Cross F/F/F/F 22-22-15-15'
          }
        },
        catalogArticle: {
          data: {
            Diameter4: 15,
            Diameter4Description: '15',
            Length4: 42.5,
            ExternalLength4: 18,
            Diameter3: 15,
            Diameter3Description: '15',
            Length3: 42.5,
            ExternalLength3: 18,
            Diameter2: 22,
            Diameter2Description: '22',
            Length2: 16,
            ConnectionType1: 32,
            Diameter1: 22,
            Diameter1Description: '22',
            Length1: 16,
            ExternalLength1: 24,
            GTIN: '4021343334849',
            ManufacturerArtNo: '1241802215'
          }
        }
      },
      binaries: {
        ModelGeometryTrimBim: {
          fileName:
            'a12c7bb1-33e5-4c7c-a37a-baeb1d800e85_ModelGeometryTrimBim.trb8',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/a12c7bb1-33e5-4c7c-a37a-baeb1d800e85/ModelGeometryTrimBim',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/a12c7bb1-33e5-4c7c-a37a-baeb1d800e85/ModelGeometryTrimBim'
        }
      }
    },
    {
      ...PropertiesTableComponentMocks.doubleTeeDiameters28And18,
      id: '18b98f3f-5953-44fb-9acc-2f0236d64966',
      attributeSets: {
        item: {
          data: {
            name: 'Cross F/F/F/F 15-15-12-12'
          }
        },
        catalogArticle: {
          data: {
            Diameter4: 12,
            Diameter4Description: '12',
            Length4: 42.5,
            ExternalLength4: 16,
            Diameter3: 12,
            Diameter3Description: '12',
            Length3: 42.5,
            ExternalLength3: 16,
            Diameter2: 15,
            Diameter2Description: '15',
            Length2: 17,
            ExternalLength2: 18,
            Diameter1: 15,
            Diameter1Description: '15',
            Length1: 17,
            ExternalLength1: 18,
            GTIN: '4021343334801',
            ManufacturerArtNo: '1241801512'
          }
        }
      },
      binaries: {
        ModelGeometryTrimBim: {
          fileName:
            '18b98f3f-5953-44fb-9acc-2f0236d64966_ModelGeometryTrimBim.trb8',
          mimeType: 'application/octet-stream',
          url:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/18b98f3f-5953-44fb-9acc-2f0236d64966/ModelGeometryTrimBim',
          permanentUrl:
            'https://topaz-stg.mepdevops.com/v1.0/binaries/18b98f3f-5953-44fb-9acc-2f0236d64966/ModelGeometryTrimBim'
        }
      }
    }
  ];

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
    softSelected = false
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
      measureUnit: MeasureUnit.none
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
    softSelected = false
  }: {
    displayValue: string;
    disabled?: boolean;
    softSelected?: boolean;
  }) {
    return {
      displayValue,
      value: _.replace(displayValue, ' ', ''),
      disabled,
      softSelected,
      measureUnit: MeasureUnit.DN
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
    measureUnit = MeasureUnit.none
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
      measureUnit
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
    measureUnit = MeasureUnit.none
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
      measureUnit
    };
  }
}
