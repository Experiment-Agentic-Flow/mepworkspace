import {
  Contributor,
  DiscoveryAttributes,
  DiscoveryContributor,
  DiscoveryItemResponse,
  DiscoveryProduct,
  DiscoveryReference,
} from '@hcworkspace/shared/content/provider/topaz/discovery/model';
import { discoveryItemMapper } from './discovery-item.mapper';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import {
  LaborData,
  LaborValues,
  LengthCountAssemblyComponent,
  PricingData,
} from '@hcworkspace/shared/content/provider/model';

describe('Discovery Item Mapper', () => {
  const getMockComponent = (contributors: Contributor[]) => {
    const mockComponent = {
      componentId: 'component-id-1',
      componentName: 'size-1',
      references: {
        catalogNumber: 'catalog-number-1',
      },
      product: {
        type: 'product-type-1',
        description: 'product-description-1',
        name: 'product-name-1',
        manufacturerName: 'product-manufacturer-1',
      },
      attributes: {
        measureType: 'Count',
      },
      contributors: [],
    };

    contributors.forEach((contributor) => {
      switch (contributor) {
        case Contributor.MCAA:
          mockComponent.contributors.push(getMockMcaaContributorInfo());
          break;
      }
    });

    return mockComponent;
  };

  const getMockMcaaContributorInfo = () => {
    return {
      provider: Contributor.MCAA,
      labor: {
        rates: [{ type: 'com', value: 0.58 }],
        uomQuantity: 1,
      },
    };
  };

  it(`should handle 'NULL' size from discovery item response`, () => {
    const discoveryItemResponse = <DiscoveryItemResponse>{
      componentId: 'component-id-1',
      componentName: 'NULL',
      references: {
        catalogNumber: 'catalog-number-1',
      },
      product: {
        type: 'type-1',
        installationType: 'installation-type-1',
        description: 'description-1',
        name: 'name-1',
        manufacturerName: 'manufacturer-name-1',
      },
      attributes: {
        measureType: 'measure-type-1',
        material: 'material-1',
        color: 'color-1',
        finish: 'finish-1',
      },
      contributors: [
        {
          provider: 'traser',
          data: {},
          pricing: {
            list: 1000,
            uomQuantity: 100,
            uom: 'C',
            currencyCode: 'USD',
          },
        },
        {
          provider: 'accubid',
          data: {
            accubidLabor: 100,
            uomQuantity: 10,
            uom: 'C',
          },
        },
      ],
    };

    expect(discoveryItemMapper.mapToDiscoveryItem(discoveryItemResponse, LaborUnits.TrimbleLabor)).toEqual(
      expect.objectContaining({
        catalogNumber: 'catalog-number-1',
        id: 'component-id-1',
        itemDescription: 'name-1',
        itemType: 'type-1',
        installationType: 'installation-type-1',
        laborHours: 100,
        laborQuantity: 10,
        manufacturerName: 'manufacturer-name-1',
        measureType: 'measure-type-1',
        size: 'No Size',
        priceQuantity: 100,
        unitPrice: 1000,
        material: 'material-1',
        color: 'color-1',
        finish: 'finish-1',
      })
    );
  });

  it(`should handle 'Not Specified' size from discovery item response`, () => {
    const discoveryItemResponse = <DiscoveryItemResponse>{
      componentId: 'component-id-1',
      componentName: 'Not Specified',
      references: {
        catalogNumber: 'catalog-number-1',
      },
      product: {
        type: 'type-1',
        installationType: 'installation-type-1',
        description: 'description-1',
        name: 'name-1',
        manufacturerName: 'manufacturer-name-1',
      },
      attributes: {
        measureType: 'measure-type-1',
        material: 'material-1',
        color: 'color-1',
        finish: 'finish-1',
      },
      contributors: [
        {
          provider: 'traser',
          data: {},
          pricing: {
            list: 1000,
            uomQuantity: 100,
            uom: 'C',
            currencyCode: 'USD',
          },
        },
        {
          provider: 'accubid',
          data: {
            accubidLabor: 100,
            uomQuantity: 10,
            uom: 'C',
          },
        },
      ],
    };

    expect(discoveryItemMapper.mapToDiscoveryItem(discoveryItemResponse, LaborUnits.TrimbleLabor)).toEqual(
      expect.objectContaining({
        catalogNumber: 'catalog-number-1',
        id: 'component-id-1',
        itemDescription: 'name-1',
        itemType: 'type-1',
        installationType: 'installation-type-1',
        laborHours: 100,
        laborQuantity: 10,
        manufacturerName: 'manufacturer-name-1',
        measureType: 'measure-type-1',
        size: 'No Size',
        priceQuantity: 100,
        unitPrice: 1000,
        material: 'material-1',
        color: 'color-1',
        finish: 'finish-1',
      })
    );
  });

  it(`should handle undefined contributors from discovery item response`, () => {
    const discoveryItemResponse = <DiscoveryItemResponse>{
      componentId: 'component-id-1',
      componentName: 'NULL',
      references: {
        catalogNumber: 'catalog-number-1',
      },
      product: {
        type: 'type-1',
        description: 'description-1',
        name: 'name-1',
        manufacturerName: 'manufacturer-name-1',
      },
      attributes: {
        measureType: 'measure-type-1',
        material: 'material-1',
        finish: 'finish-1',
        color: 'color-1',
      },
      contributors: undefined,
    };

    expect(discoveryItemMapper.mapToDiscoveryItem(discoveryItemResponse, LaborUnits.TrimbleLabor)).toEqual(
      expect.objectContaining({
        catalogNumber: 'catalog-number-1',
        id: 'component-id-1',
        itemDescription: 'name-1',
        itemType: 'type-1',
        laborHours: undefined,
        laborQuantity: undefined,
        manufacturerName: 'manufacturer-name-1',
        measureType: 'measure-type-1',
        size: 'No Size',
        priceQuantity: undefined,
        unitPrice: undefined,
        material: 'material-1',
        color: 'color-1',
        finish: 'finish-1',
      })
    );
  });

  it(`should handle undefined references from discovery item response`, () => {
    const discoveryItemResponse = <DiscoveryItemResponse>{
      componentId: 'component-id-1',
      componentName: 'NULL',
      product: {
        type: 'type-1',
        description: 'description-1',
        name: 'name-1',
        manufacturerName: 'manufacturer-name-1',
      },
      attributes: {
        measureType: 'measure-type-1',
        material: 'material-1',
        finish: 'finish-1',
        color: 'color-1',
      },
      contributors: undefined,
    };

    expect(discoveryItemMapper.mapToDiscoveryItem(discoveryItemResponse, LaborUnits.TrimbleLabor)).toEqual(
      expect.objectContaining({
        catalogNumber: undefined,
        id: 'component-id-1',
        itemDescription: 'name-1',
        itemType: 'type-1',
        laborHours: undefined,
        laborQuantity: undefined,
        manufacturerName: 'manufacturer-name-1',
        measureType: 'measure-type-1',
        size: 'No Size',
        priceQuantity: undefined,
        unitPrice: undefined,
        material: 'material-1',
        color: 'color-1',
        finish: 'finish-1',
        modelSources: [],
      })
    );
  });

  describe('Revert Component Size', () => {
    it(`should revert 'No Size' string to 'Not Specified'`, () => {
      expect(discoveryItemMapper.revertComponentSize('No Size')).toEqual('Not Specified');
    });

    it(`should not revert size string other than 'No Size'`, () => {
      expect(discoveryItemMapper.revertComponentSize('Size-1')).toEqual('Size-1');
    });
  });

  describe('Price Labor Unit is enabled', () => {
    it('should map discovery item from the discovery item response', () => {
      const discoveryItemResponse = <DiscoveryItemResponse>{
        componentId: 'component-id-1',
        componentName: 'component-name-1',
        references: {
          catalogNumber: 'catalog-number-1',
        },
        product: {
          type: 'type-1',
          description: 'description-1',
          name: 'name-1',
          manufacturerName: 'manufacturer-name-1',
        },
        attributes: {
          measureType: 'measure-type-1',
          material: 'material-1',
          finish: 'finish-1',
          color: 'color-1',
        },
        contributors: [
          {
            provider: 'traser',
            data: {},
            pricing: {
              list: 1000,
              uomQuantity: 100,
              uom: 'C',
              currencyCode: 'USD',
            },
          },
          {
            provider: 'accubid',
            data: {
              accubidLabor: 100,
              uomQuantity: 10,
              uom: 'C',
            },
          },
        ],
      };

      expect(discoveryItemMapper.mapToDiscoveryItem(discoveryItemResponse, LaborUnits.TrimbleLabor)).toEqual(
        expect.objectContaining({
          catalogNumber: 'catalog-number-1',
          id: 'component-id-1',
          itemDescription: 'name-1',
          itemType: 'type-1',
          laborHours: 100,
          laborValues: {
            [LaborUnits.TrimbleLabor]: 100,
            [LaborUnits.Labor2]: 100 * 1.25,
            [LaborUnits.Labor3]: 100 * 1.5,
          },
          laborQuantity: 10,
          manufacturerName: 'manufacturer-name-1',
          measureType: 'measure-type-1',
          size: 'component-name-1',
          priceQuantity: 100,
          unitPrice: 1000,
          material: 'material-1',
          finish: 'finish-1',
          color: 'color-1',
        })
      );
    });
  });

  // This behavior is trying to standardize the response but some of the transformations may not be wanted
  // by all consumers. Additionally the approach isn't very extensible e.g when more contributors are added.
  // Raised ticket HON-19504 to review this and decide on what approach to take going forward.
  describe('Price and Labor Quantity', () => {
    describe('NECA Labor', () => {
      it('should save the NECA labor values to a laborValues object if Neca labor exists', () => {
        const discoveryItemResponse = {
          attributes: {},
          contributors: [
            {
              provider: Contributor.NECA,
              labor: {
                rates: [
                  { type: 'Normal', value: 2.0 },
                  { type: 'Difficult', value: 3.0 },
                  { type: 'VeryDifficult', value: 4.0 },
                ],
                uomQuantity: 100,
              },
            },
          ],
          product: {},
          references: {},
        } as DiscoveryItemResponse;
        expect(discoveryItemMapper.mapToDiscoveryItem(discoveryItemResponse, LaborUnits.TrimbleLabor)).toEqual(
          expect.objectContaining({
            laborValues: {
              [LaborUnits.NECANormal]: 2.0,
              [LaborUnits.NECADifficult]: 3.0,
              [LaborUnits.NECAVeryDifficult]: 4.0,
            },
          })
        );
      });

      it('should not save the NECA labor values to a laborValues object if Neca labor doesnt exists', () => {
        const discoveryItemResponse = {
          attributes: {},
          contributors: [],
          product: {},
          references: {},
        } as DiscoveryItemResponse;
        expect(discoveryItemMapper.mapToDiscoveryItem(discoveryItemResponse, LaborUnits.TrimbleLabor)).toEqual(
          expect.objectContaining({
            laborValues: {},
          })
        );
      });
    });

    describe('Luckins', () => {
      it('should map the price and labor values and save the labor hours in a laborValues object when they exist', () => {
        const discoveryItemResponse = {
          attributes: {},
          contributors: [
            {
              provider: Contributor.Luckins,
              pricing: {
                uomQuantity: 100,
                list: 20,
              },
              labor: {
                uomQuantity: 1,
                rates: [{ type: 'Luckins', value: 0.15 }],
              },
            },
          ],
          product: {},
          references: {},
        } as DiscoveryItemResponse;
        expect(discoveryItemMapper.mapToDiscoveryItem(discoveryItemResponse, LaborUnits.TrimbleLabor)).toEqual(
          expect.objectContaining({
            laborHours: 0.15,
            laborValues: { [LaborUnits.TrimbleLabor]: 0.15 },
            laborQuantity: 1,
            unitPrice: 20,
            priceQuantity: 100,
          })
        );
      });

      it('should map the price values when exist and set labor 0 when labor is missing', () => {
        const discoveryItemResponse = {
          attributes: {},
          contributors: [
            {
              provider: Contributor.Luckins,
              pricing: {
                uomQuantity: 100,
                list: 20,
              },
              labor: {},
            },
          ],
          product: {},
          references: {},
        } as DiscoveryItemResponse;
        expect(discoveryItemMapper.mapToDiscoveryItem(discoveryItemResponse, LaborUnits.TrimbleLabor)).toEqual(
          expect.objectContaining({ laborHours: 0, laborQuantity: 100, unitPrice: 20, priceQuantity: 100 })
        );
      });

      it('should NOT map missing price and labor values', () => {
        const discoveryItemResponse = {
          attributes: {},
          contributors: [],
          product: {},
          references: {},
        } as DiscoveryItemResponse;
        expect(discoveryItemMapper.mapToDiscoveryItem(discoveryItemResponse, LaborUnits.TrimbleLabor)).toEqual(
          expect.objectContaining({
            laborHours: undefined,
            laborQuantity: 1,
            unitPrice: undefined,
            priceQuantity: 1,
            laborValues: {},
          })
        );
      });
    });

    describe('MCAA Labor', () => {
      it('should map the mcaa labor values', () => {
        const discoveryItemResponse = <DiscoveryItemResponse>getMockComponent([Contributor.MCAA]);
        const expected = getMockMcaaContributorInfo();

        expect(discoveryItemMapper.mapToDiscoveryItem(discoveryItemResponse, LaborUnits.MCAALabor)).toEqual(
          expect.objectContaining({
            laborHours: expected.labor.rates.find((r) => r.type === 'com').value,
            laborQuantity: expected.labor.uomQuantity,
          })
        );
      });

      it('should save the MCAA labor value, Labor2 and labor3 to the laborValues property when a value exists', () => {
        const discoveryItemResponse = <DiscoveryItemResponse>getMockComponent([Contributor.MCAA]);
        const expected = getMockMcaaContributorInfo();

        const mcaaLabor = expected.labor.rates.find((r) => r.type === 'com').value;
        const labor1 = mcaaLabor * 0.75;
        expect(discoveryItemMapper.mapToDiscoveryItem(discoveryItemResponse, LaborUnits.MCAALabor)).toEqual(
          expect.objectContaining({
            laborValues: {
              [LaborUnits.MCAALabor]: mcaaLabor,
              [LaborUnits.TrimbleLabor]: labor1,
              [LaborUnits.Labor2]: labor1 * 1.25,
              [LaborUnits.Labor3]: labor1 * 1.5,
            },
          })
        );
      });

      it('should NOT save the MCAA labor value to the laborValues property when a value does not exists', () => {
        const discoveryItemResponse = <DiscoveryItemResponse>getMockComponent([Contributor.MCAA]);
        discoveryItemResponse.contributors.find((c) => c.provider === Contributor.MCAA).labor = null;

        expect(discoveryItemMapper.mapToDiscoveryItem(discoveryItemResponse, LaborUnits.MCAALabor)).toEqual(
          expect.objectContaining({
            laborValues: {},
          })
        );
      });
    });

    describe('Default Price Unit and Labor Unit', () => {
      it('should default the price unit to be the same as the labor unit when the price unit is missing and no price exists', () => {
        const discoveryItemResponse = <DiscoveryItemResponse>{
          componentId: 'component-id-1',
          componentName: 'component-name-1',
          references: {
            catalogNumber: 'catalog-number-1',
          },
          product: {
            type: 'type-1',
            description: 'description-1',
            name: 'name-1',
            manufacturerName: 'manufacturer-name-1',
          },
          attributes: {
            measureType: 'measure-type-1',
          },
          contributors: [
            {
              provider: 'traser',
              data: {},
              pricing: {
                list: null,
                uomQuantity: null,
              },
            },
            {
              provider: 'accubid',
              data: {
                accubidLabor: 100,
                uomQuantity: 10,
                uom: 'C',
              },
            },
          ],
        };

        expect(discoveryItemMapper.mapToDiscoveryItem(discoveryItemResponse, LaborUnits.TrimbleLabor)).toEqual(
          expect.objectContaining({
            catalogNumber: 'catalog-number-1',
            id: 'component-id-1',
            itemDescription: 'name-1',
            itemType: 'type-1',
            laborHours: 100,
            laborValues: {
              [LaborUnits.TrimbleLabor]: 100,
              [LaborUnits.Labor2]: 100 * 1.25,
              [LaborUnits.Labor3]: 100 * 1.5,
            },
            laborQuantity: 10,
            manufacturerName: 'manufacturer-name-1',
            measureType: 'measure-type-1',
            size: 'component-name-1',
            priceQuantity: 10,
          })
        );
      });

      it('should default the labor unit to be the same as the price unit when the labor unit is missing and no labor exists', () => {
        const discoveryItemResponse = <DiscoveryItemResponse>{
          componentId: 'component-id-1',
          componentName: 'component-name-1',
          references: {
            catalogNumber: 'catalog-number-1',
          },
          product: {
            type: 'type-1',
            description: 'description-1',
            name: 'name-1',
            manufacturerName: 'manufacturer-name-1',
          },
          attributes: {
            measureType: 'measure-type-1',
          },
          contributors: [
            {
              provider: 'traser',
              data: {},
              pricing: {
                list: 100,
                uomQuantity: 10,
                uom: 'C',
                currencyCode: 'USD',
              },
            },
            {
              provider: 'accubid',
              data: {
                accubidLabor: null,
                uomQuantity: null,
                uom: 'C',
              },
            },
          ],
        };

        expect(discoveryItemMapper.mapToDiscoveryItem(discoveryItemResponse, LaborUnits.TrimbleLabor)).toEqual(
          expect.objectContaining({
            catalogNumber: 'catalog-number-1',
            id: 'component-id-1',
            itemDescription: 'name-1',
            itemType: 'type-1',
            laborQuantity: 10,
            manufacturerName: 'manufacturer-name-1',
            measureType: 'measure-type-1',
            size: 'component-name-1',
            priceQuantity: 10,
            unitPrice: 100,
          })
        );
      });

      it('should default both the price and labor to 1 when neither a price / labor unit exist', () => {
        const discoveryItemResponse = <DiscoveryItemResponse>{
          componentId: 'component-id-1',
          componentName: 'component-name-1',
          references: {
            catalogNumber: 'catalog-number-1',
          },
          product: {
            type: 'type-1',
            description: 'description-1',
            name: 'name-1',
            manufacturerName: 'manufacturer-name-1',
          },
          attributes: {
            measureType: 'measure-type-1',
            material: 'material-1',
            color: 'color-1',
            finish: 'finish-1',
          },
          contributors: [
            {
              provider: 'traser',
              data: {},
              pricing: {
                list: null,
                uomQuantity: null,
                uom: 'C',
                currencyCode: 'USD',
              },
            },
            {
              provider: 'accubid',
              data: {
                accubidLabor: null,
                uomQuantity: null,
                uom: 'C',
              },
            },
          ],
        };

        expect(discoveryItemMapper.mapToDiscoveryItem(discoveryItemResponse, LaborUnits.TrimbleLabor)).toEqual(
          expect.objectContaining({
            catalogNumber: 'catalog-number-1',
            id: 'component-id-1',
            itemDescription: 'name-1',
            itemType: 'type-1',
            laborQuantity: 1,
            manufacturerName: 'manufacturer-name-1',
            measureType: 'measure-type-1',
            size: 'component-name-1',
            priceQuantity: 1,
            material: 'material-1',
            finish: 'finish-1',
            color: 'color-1',
          })
        );
      });
    });

    it('should handle traser data is undefined', () => {
      const discoveryItemResponse = <DiscoveryItemResponse>{
        componentId: 'component-id-1',
        componentName: 'component-name-1',
        references: {
          catalogNumber: 'catalog-number-1',
        },
        product: {
          type: 'type-1',
          description: 'description-1',
          name: 'name-1',
          manufacturerName: 'manufacturer-name-1',
        },
        attributes: {
          measureType: 'measure-type-1',
          material: 'material-1',
          finish: 'finish-1',
          color: 'color-1',
        },
        contributors: [
          {
            provider: 'traser',
            data: {},
            pricing: {
              list: 1000,
              uomQuantity: 100,
              uom: 'C',
              currencyCode: 'USD',
            },
          },
        ],
      };

      expect(discoveryItemMapper.mapToDiscoveryItem(discoveryItemResponse, LaborUnits.TrimbleLabor)).toEqual(
        expect.objectContaining({
          catalogNumber: 'catalog-number-1',
          id: 'component-id-1',
          itemDescription: 'name-1',
          itemType: 'type-1',
          laborHours: undefined,
          laborValues: {},
          laborQuantity: 100,
          manufacturerName: 'manufacturer-name-1',
          measureType: 'measure-type-1',
          size: 'component-name-1',
          priceQuantity: 100,
          unitPrice: 1000,
          material: 'material-1',
          finish: 'finish-1',
          color: 'color-1',
        })
      );
    });

    it('should set to accubid data if traser data is undefined and save the labor hours in a laborValues object', () => {
      const discoveryItemResponse = <DiscoveryItemResponse>{
        componentId: 'component-id-1',
        componentName: 'component-name-1',
        references: {
          catalogNumber: 'catalog-number-1',
        },
        product: {
          type: 'type-1',
          description: 'description-1',
          name: 'name-1',
          manufacturerName: 'manufacturer-name-1',
        },
        attributes: {
          measureType: 'measure-type-1',
          material: 'material-1',
          finish: 'finish-1',
          color: 'color-1',
        },
        contributors: [
          {
            provider: 'accubid',
            data: {
              accubidLabor: 100,
              uomQuantity: 10,
              uom: 'C',
            },
          },
        ],
      };

      expect(discoveryItemMapper.mapToDiscoveryItem(discoveryItemResponse, LaborUnits.TrimbleLabor)).toEqual(
        expect.objectContaining({
          catalogNumber: 'catalog-number-1',
          id: 'component-id-1',
          itemDescription: 'name-1',
          itemType: 'type-1',
          laborHours: 100,
          laborValues: {
            [LaborUnits.TrimbleLabor]: 100,
            [LaborUnits.Labor2]: 100 * 1.25,
            [LaborUnits.Labor3]: 100 * 1.5,
          },
          laborQuantity: 10,
          manufacturerName: 'manufacturer-name-1',
          measureType: 'measure-type-1',
          size: 'component-name-1',
          priceQuantity: 10,
          unitPrice: undefined,
          material: 'material-1',
          finish: 'finish-1',
          color: 'color-1',
        })
      );
    });
  });

  describe('Model sources', () => {
    it("should add 'buildingData' as a source if data contains 'BuildingData' as references.internalSources", () => {
      const discoveryItemResponse = <DiscoveryItemResponse>{
        componentId: 'component-id-1',
        componentName: 'NULL',
        references: {
          catalogNumber: 'catalog-number-1',
          internalSources: ['RandomStuff', 'BuildingData', 'BuildingDataId'],
        },
        product: {
          type: 'type-1',
          description: 'description-1',
          name: 'name-1',
          manufacturerName: 'manufacturer-name-1',
        },
        attributes: {
          measureType: 'measure-type-1',
          material: 'material-1',
          finish: 'finish-1',
          color: 'color-1',
        },
        contributors: [
          {
            provider: 'accubid',
            data: {
              accubidLabor: 100,
              uomQuantity: 10,
              uom: 'C',
            },
          },
        ],
      };

      expect(
        discoveryItemMapper.mapToDiscoveryItem(discoveryItemResponse, LaborUnits.TrimbleLabor).modelSources
      ).toContain('buildingData');
    });

    it("should add 'materia' as a source if data has a contributor with provider 'materia'", () => {
      const discoveryItemResponse = <DiscoveryItemResponse>{
        componentId: 'component-id-1',
        componentName: 'NULL',
        references: {
          catalogNumber: 'catalog-number-1',
          internalSources: ['RandomStuff', 'BuildingData', 'BuildingDataId'],
        },
        product: {
          type: 'type-1',
          description: 'description-1',
          name: 'name-1',
          manufacturerName: 'manufacturer-name-1',
        },
        attributes: {
          measureType: 'measure-type-1',
          material: 'material-1',
          finish: 'finish-1',
          color: 'color-1',
        },
        contributors: [
          {
            provider: 'materia',
            data: {
              accubidLabor: 100,
              uomQuantity: 10,
              uom: 'C',
            },
          },
        ],
      };

      expect(
        discoveryItemMapper.mapToDiscoveryItem(discoveryItemResponse, LaborUnits.TrimbleLabor).modelSources
      ).toContain('materia');
    });
  });

  describe('laborHoursFromLaborValue', () => {
    const defaultValue = 10;
    const laborValues: LaborValues = {
      [LaborUnits.NECANormal]: 1,
      [LaborUnits.NECADifficult]: 2,
      [LaborUnits.NECAVeryDifficult]: 3,
      [LaborUnits.Labor2]: 4,
      [LaborUnits.Labor3]: 5,
    };

    it('should laborHoursFromLaborValue', () => {
      expect(discoveryItemMapper.laborHoursFromLaborValue(defaultValue, laborValues, LaborUnits.NECANormal)).not.toBe(
        defaultValue
      );
      expect(
        discoveryItemMapper.laborHoursFromLaborValue(defaultValue, laborValues, LaborUnits.NECADifficult)
      ).not.toBe(defaultValue);
      expect(
        discoveryItemMapper.laborHoursFromLaborValue(defaultValue, laborValues, LaborUnits.NECAVeryDifficult)
      ).not.toBe(defaultValue);
      expect(discoveryItemMapper.laborHoursFromLaborValue(defaultValue, laborValues, LaborUnits.TrimbleLabor)).toBe(0);
      expect(discoveryItemMapper.laborHoursFromLaborValue(defaultValue, undefined, LaborUnits.NECANormal)).toBe(
        defaultValue
      );
    });

    it('should return the labor hours from laborValues when laborUnits exists in laborValues', () => {
      expect(discoveryItemMapper.laborHoursFromLaborValue(defaultValue, laborValues, LaborUnits.NECANormal)).toBe(1);
      expect(discoveryItemMapper.laborHoursFromLaborValue(defaultValue, laborValues, LaborUnits.NECADifficult)).toBe(2);
      expect(
        discoveryItemMapper.laborHoursFromLaborValue(defaultValue, laborValues, LaborUnits.NECAVeryDifficult)
      ).toBe(3);
      expect(discoveryItemMapper.laborHoursFromLaborValue(defaultValue, laborValues, LaborUnits.Labor2)).toBe(4);
      expect(discoveryItemMapper.laborHoursFromLaborValue(defaultValue, laborValues, LaborUnits.Labor3)).toBe(5);
    });

    it('should return 0 when laborUnits exists, but the value is not in laborValues', () => {
      expect(discoveryItemMapper.laborHoursFromLaborValue(defaultValue, laborValues, LaborUnits.MCAALabor)).toBe(0);
      expect(discoveryItemMapper.laborHoursFromLaborValue(defaultValue, laborValues, LaborUnits.TrimbleLabor)).toBe(0);
      expect(discoveryItemMapper.laborHoursFromLaborValue(defaultValue, laborValues, LaborUnits.UKLabour)).toBe(0);
      expect(discoveryItemMapper.laborHoursFromLaborValue(defaultValue, laborValues, LaborUnits.CustomLabor)).toBe(0);
    });

    it('should return default labor hours when laborUnits is valid but laborValues has no entries', () => {
      expect(discoveryItemMapper.laborHoursFromLaborValue(defaultValue, {}, LaborUnits.NECANormal)).toBe(defaultValue);
    });

    [null, undefined].forEach((value) => {
      it(`should return default labor hours when laborValues exists but laborUnits is ${value}`, () => {
        expect(discoveryItemMapper.laborHoursFromLaborValue(defaultValue, laborValues, value)).toBe(defaultValue);
      });
    });

    [null, undefined].forEach((value) => {
      it(`should return default labor hours when laborUnits is valid but laborValues is ${value}`, () => {
        expect(discoveryItemMapper.laborHoursFromLaborValue(defaultValue, value, LaborUnits.NECANormal)).toBe(
          defaultValue
        );
      });
    });

    it('should return the default labor hours when laborUnits is valid and laborValues is valid but empty', () => {
      expect(discoveryItemMapper.laborHoursFromLaborValue(defaultValue, {}, LaborUnits.MCAALabor)).toBe(defaultValue);
    });
  });

  describe('mapFromDiscoveryItemResponse', () => {
    it('should throw an error if item details is null', () => {
      expect(() => discoveryItemMapper.mapFromDiscoveryItemResponse(null, null)).toThrowError();
    });

    it('should map netPrice, pricePerUnit, currency, and priceQuantity to the pricing field', () => {
      const result = discoveryItemMapper.mapFromDiscoveryItemResponse(
        {
          componentId: 'test1',
          attributes: { measureType: 'Length' } as any,
          references: { catalogNumber: 'SCH16B' } as any,
          contributors: [
            {
              provider: 'traser',
              data: {},
              pricing: {
                list: 123,
                uomQuantity: 789,
                currencyCode: 'USD',
              },
            },
          ] as any,
          componentName: 'string',
          componentGroup: '',
          product: {} as any,
        },
        {} as LengthCountAssemblyComponent
      );

      expect(result.pricing).toEqual(<any>{
        provider: 'traser',
        list: 123,
        uomQuantity: 789,
        currency: 'USD',
      });
    });

    it('should map netPrice, pricePerUnit, and priceQuantity to the pricing field', () => {
      const expectedLaborValues = {
        [LaborUnits.TrimbleLabor]: 123,
        [LaborUnits.Labor2]: 123 * 1.25,
        [LaborUnits.Labor3]: 123 * 1.5,
      };
      const result = discoveryItemMapper.mapFromDiscoveryItemResponse(
        {
          componentId: 'test1',
          attributes: { measureType: 'Length' } as any,
          references: { catalogNumber: 'SCH16B' } as any,
          contributors: [{ provider: 'accubid', data: { accubidLabor: 123, uomQuantity: 789 } }] as any,
          componentName: 'string',
          componentGroup: '',
          product: {} as any,
        },
        {} as LengthCountAssemblyComponent
      );

      expect(result.labor).toEqual(<any>{
        provider: 'accubid',
        value: 123,
        uomQuantity: 789,
        laborValues: expectedLaborValues,
      });
    });

    it('should map all properties correctly including measure type', () => {
      const topazResponseItem: DiscoveryItemResponse = {
        componentId: '517185',
        componentName: 'Topaz Item',
        references: { catalogNumber: 'SCH16B' } as DiscoveryReference,
        attributes: {
          material: 'Metal',
          color: 'Color',
          finish: 'Finish',
          measureType: 'Count',
        } as DiscoveryAttributes,
        componentGroup: 'topaz group',
        product: {
          name: 'topaz item name',
          class: 'topaz item class',
          type: 'topaz item type',
          line: 'topaz item line',
          installationType: 'topaz item installation type',
          manufacturerName: 'topaz item manufacturer name',
        } as DiscoveryProduct,
        contributors: [
          {
            provider: 'traser',
            data: {},
            pricing: {
              list: 123,
              uomQuantity: 789,
              currencyCode: 'USD',
            },
          },
          { provider: 'accubid', data: { accubidLabor: 123, uomQuantity: 789, currency: 'USD' } },
        ] as DiscoveryContributor[],
      };
      const assemblyComponentSummary: any = {
        quantity: 1,
        frequency: 1,
        calculationType: 'Count',
      };
      const expectedLaborValues = {
        [LaborUnits.TrimbleLabor]: 123,
        [LaborUnits.Labor2]: 123 * 1.25,
        [LaborUnits.Labor3]: 123 * 1.5,
      };
      const expectedResult = <LengthCountAssemblyComponent>{
        componentId: '517185',
        componentName: 'Topaz Item',
        calculationType: 'Count',
        quantity: 1,
        frequency: 1,
        catalogNumber: 'SCH16B',
        productName: 'topaz item name',
        componentGroup: 'topaz group',
        productClass: 'topaz item class',
        productType: 'topaz item type',
        installationType: 'topaz item installation type',
        measureType: 'Count',
        productLine: 'topaz item line',
        material: 'Metal',
        color: 'Color',
        finish: 'Finish',
        manufacturerName: 'topaz item manufacturer name',
        pricing: {
          provider: 'traser',
          list: 123,
          uomQuantity: 789,
          currency: 'USD',
        } as PricingData,
        labor: {
          provider: 'accubid',
          value: 123,
          uomQuantity: 789,
          laborValues: expectedLaborValues,
        } as LaborData,
      };

      const result = discoveryItemMapper.mapFromDiscoveryItemResponse(topazResponseItem, assemblyComponentSummary);

      expect(result).toEqual(expectedResult);
    });
  });
});
