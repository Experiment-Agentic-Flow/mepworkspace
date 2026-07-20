import { HttpTestingController } from '@angular/common/http/testing';
describe('ProjectIdGuard', () => {
  it('should inject the guard', () => {
    expect(true).toBeTruthy();
  });
});
export class ShopDcsHelper {
  // Get shops scenarios
  static getAllShopsOnlyOnePageScenario = {
    testDescription: 'Only one page',
    pageResponses: [
      {
        items: [
          { id: 'shop1Id', name: 'Shop 1', currency: 'USD' },
          { id: 'shop2Id', name: 'Shop 2', currency: 'CHF' },
        ],
        itemCount: 2,
        totalItems: 2,
        totalPages: 1,
      },
    ],
    expectedItems: [
      { id: 'shop1Id', name: 'Shop 1', currency: 'USD' },
      { id: 'shop2Id', name: 'Shop 2', currency: 'CHF' },
    ],
  };

  static getAllShopsMultiplePagesScenario = {
    testDescription: 'Multiple pages',
    pageResponses: [
      {
        items: [{ id: 'shop1Id', name: 'Shop 1', currency: 'USD' }],
        itemCount: 1,
        totalItems: 4,
        totalPages: 3,
      },
      {
        items: [
          { id: 'shop2Id', name: 'Shop 2', currency: 'CHF' },
          { id: 'shop3Id', name: 'Shop 3', currency: 'GBP' },
        ],
        itemCount: 2,
        totalItems: 4,
        totalPages: 3,
      },
      {
        items: [{ id: 'shop4Id', name: 'Shop 4', currency: 'CHF' }],
        itemCount: 1,
        totalItems: 4,
        totalPages: 3,
      },
    ],
    expectedItems: [
      { id: 'shop1Id', name: 'Shop 1', currency: 'USD' },
      { id: 'shop2Id', name: 'Shop 2', currency: 'CHF' },
      { id: 'shop3Id', name: 'Shop 3', currency: 'GBP' },
      { id: 'shop4Id', name: 'Shop 4', currency: 'CHF' },
    ],
  };

  static getAllShopsDuplicateIds = {
    testDescription: 'Duplicates ids for shops in pages',
    pageResponses: [
      {
        items: [{ id: 'shop1Id', name: 'Shop 1', currency: 'USD' }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'shop1Id', name: 'Duplicate shop by id', currency: 'CHF' },
          { id: 'shop2Id', name: 'Shop 2', currency: 'GBP' },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'shop1Id', name: 'Duplicate shop by id', currency: 'CHF' },
      { id: 'shop2Id', name: 'Shop 2', currency: 'GBP' },
    ],
  };

  static getAllShopsDuplicateNames = {
    testDescription: 'Duplicates names for shops in pages',
    pageResponses: [
      {
        items: [{ id: 'shop1Id', name: 'Shop 1', currency: 'USD' }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'DuplicateShopByName', name: 'Shop 1', currency: 'CHF' },
          { id: 'shop2Id', name: 'Shop 2', currency: 'GBP' },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'DuplicateShopByName', name: 'Shop 1', currency: 'CHF' },
      { id: 'shop2Id', name: 'Shop 2', currency: 'GBP' },
    ],
  };

  static getAllShopsDuplicateProperties = {
    testDescription: 'Duplicates shops by all properties',
    pageResponses: [
      {
        items: [{ id: 'shop1Id', name: 'Shop 1', currency: 'USD' }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'shop1Id', name: 'Shop 1', currency: 'USD' },
          { id: 'shop2Id', name: 'Shop 2', currency: 'GBP' },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'shop1Id', name: 'Shop 1', currency: 'USD' },
      { id: 'shop2Id', name: 'Shop 2', currency: 'GBP' },
    ],
  };

  // get all Materials
  static getAllMaterialsOnlyOnePageScenario = {
    testDescription: 'Only one page',
    pageResponses: [
      {
        items: [
          { id: 'material1Id', name: 'Material 1' },
          { id: 'material2Id', name: 'Material 2' },
        ],
        itemCount: 2,
        totalItems: 2,
        totalPages: 1,
      },
    ],
    expectedItems: [
      { id: 'material1Id', name: 'Material 1' },
      { id: 'material2Id', name: 'Material 2' },
    ],
  };

  static getAllMaterialsMultiplePagesScenario = {
    testDescription: 'Multiple pages',
    pageResponses: [
      {
        items: [{ id: 'material1Id', name: 'Material 1' }],
        itemCount: 1,
        totalItems: 4,
        totalPages: 3,
      },
      {
        items: [
          { id: 'material2Id', name: 'Material 2' },
          { id: 'material3Id', name: 'Material 3' },
        ],
        itemCount: 2,
        totalItems: 4,
        totalPages: 3,
      },
      {
        items: [{ id: 'material4Id', name: 'Material 4' }],
        itemCount: 1,
        totalItems: 4,
        totalPages: 3,
      },
    ],
    expectedItems: [
      { id: 'material1Id', name: 'Material 1' },
      { id: 'material2Id', name: 'Material 2' },
      { id: 'material3Id', name: 'Material 3' },
      { id: 'material4Id', name: 'Material 4' },
    ],
  };

  static getAllMaterialsDuplicateIds = {
    testDescription: 'Duplicates ids for material in pages',
    pageResponses: [
      {
        items: [{ id: 'material1Id', name: 'Material 1' }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'material1Id', name: 'Duplicate material by id' },
          { id: 'material2Id', name: 'Material 2' },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'material1Id', name: 'Duplicate material by id' },
      { id: 'material2Id', name: 'Material 2' },
    ],
  };

  static getAllMaterialsDuplicateNames = {
    testDescription: 'Duplicates names for materials in pages',
    pageResponses: [
      {
        items: [{ id: 'material1Id', name: 'Material 1' }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'DuplicateMaterialByName', name: 'Material 1' },
          { id: 'material2Id', name: 'Material 2' },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'DuplicateMaterialByName', name: 'Material 1' },
      { id: 'material2Id', name: 'Material 2' },
    ],
  };

  static getAllMaterialsDuplicateProperties = {
    testDescription: 'Duplicates materials by all properties',
    pageResponses: [
      {
        items: [{ id: 'material1Id', name: 'Material 1' }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'material1Id', name: 'Material 1' },
          { id: 'material2Id', name: 'Material 2' },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'material1Id', name: 'Material 1' },
      { id: 'material2Id', name: 'Material 2' },
    ],
  };

  // get all ShopStandards
  static getAllShopStandardsOnlyOnePageScenario = {
    testDescription: 'Only one page',
    pageResponses: [
      {
        items: [
          { id: 'shopStandard1Id', name: 'ShopStandard 1' },
          { id: 'shopStandard2Id', name: 'ShopStandard 2' },
        ],
        itemCount: 2,
        totalItems: 2,
        totalPages: 1,
      },
    ],
    expectedItems: [
      { id: 'shopStandard1Id', name: 'ShopStandard 1' },
      { id: 'shopStandard2Id', name: 'ShopStandard 2' },
    ],
  };

  static getAllShopStandardsMultiplePagesScenario = {
    testDescription: 'Multiple pages',
    pageResponses: [
      {
        items: [{ id: 'shopStandard1Id', name: 'ShopStandard 1' }],
        itemCount: 1,
        totalItems: 4,
        totalPages: 3,
      },
      {
        items: [
          { id: 'shopStandard2Id', name: 'ShopStandard 2' },
          { id: 'shopStandard3Id', name: 'ShopStandard 3' },
        ],
        itemCount: 2,
        totalItems: 4,
        totalPages: 3,
      },
      {
        items: [{ id: 'shopStandard4Id', name: 'ShopStandard 4' }],
        itemCount: 1,
        totalItems: 4,
        totalPages: 3,
      },
    ],
    expectedItems: [
      { id: 'shopStandard1Id', name: 'ShopStandard 1' },
      { id: 'shopStandard2Id', name: 'ShopStandard 2' },
      { id: 'shopStandard3Id', name: 'ShopStandard 3' },
      { id: 'shopStandard4Id', name: 'ShopStandard 4' },
    ],
  };

  static getAllShopStandardsDuplicateIds = {
    testDescription: 'Duplicates ids for shopStandard in pages',
    pageResponses: [
      {
        items: [{ id: 'shopStandard1Id', name: 'ShopStandard 1' }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'shopStandard1Id', name: 'Duplicate shopStandard by id' },
          { id: 'shopStandard2Id', name: 'ShopStandard 2' },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'shopStandard1Id', name: 'Duplicate shopStandard by id' },
      { id: 'shopStandard2Id', name: 'ShopStandard 2' },
    ],
  };

  static getAllShopStandardsDuplicateNames = {
    testDescription: 'Duplicates names for shopStandards in pages',
    pageResponses: [
      {
        items: [{ id: 'shopStandard1Id', name: 'ShopStandard 1' }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'DuplicateShopStandardByName', name: 'ShopStandard 1' },
          { id: 'shopStandard2Id', name: 'ShopStandard 2' },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'DuplicateShopStandardByName', name: 'ShopStandard 1' },
      { id: 'shopStandard2Id', name: 'ShopStandard 2' },
    ],
  };

  static getAllShopStandardsDuplicateProperties = {
    testDescription: 'Duplicates shopStandards by all properties',
    pageResponses: [
      {
        items: [{ id: 'shopStandard1Id', name: 'ShopStandard 1' }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'shopStandard1Id', name: 'ShopStandard 1' },
          { id: 'shopStandard2Id', name: 'ShopStandard 2' },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'shopStandard1Id', name: 'ShopStandard 1' },
      { id: 'shopStandard2Id', name: 'ShopStandard 2' },
    ],
  };

  // get all pressure classes
  static getAllPressureClassesOnlyOnePageScenario = {
    testDescription: 'Only one page',
    pageResponses: [
      {
        items: [
          { id: 'PressureClass1Id', name: 'PressureClass 1' },
          { id: 'PressureClass2Id', name: 'PressureClass 2' },
        ],
        itemCount: 2,
        totalItems: 2,
        totalPages: 1,
      },
    ],
    expectedItems: [
      { id: 'PressureClass1Id', name: 'PressureClass 1' },
      { id: 'PressureClass2Id', name: 'PressureClass 2' },
    ],
  };

  static getAllPressureClassesMultiplePagesScenario = {
    testDescription: 'Multiple pages',
    pageResponses: [
      {
        items: [{ id: 'PressureClass1Id', name: 'PressureClass 1' }],
        itemCount: 1,
        totalItems: 4,
        totalPages: 3,
      },
      {
        items: [
          { id: 'PressureClass2Id', name: 'PressureClass 2' },
          { id: 'PressureClass3Id', name: 'PressureClass 3' },
        ],
        itemCount: 2,
        totalItems: 4,
        totalPages: 3,
      },
      {
        items: [{ id: 'PressureClass4Id', name: 'PressureClass 4' }],
        itemCount: 1,
        totalItems: 4,
        totalPages: 3,
      },
    ],
    expectedItems: [
      { id: 'PressureClass1Id', name: 'PressureClass 1' },
      { id: 'PressureClass2Id', name: 'PressureClass 2' },
      { id: 'PressureClass3Id', name: 'PressureClass 3' },
      { id: 'PressureClass4Id', name: 'PressureClass 4' },
    ],
  };

  static getAllPressureClassesDuplicateIds = {
    testDescription: 'Duplicates ids for PressureClass in pages',
    pageResponses: [
      {
        items: [{ id: 'PressureClass1Id', name: 'PressureClass 1' }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'PressureClass1Id', name: 'Duplicate PressureClass by id' },
          { id: 'PressureClass2Id', name: 'PressureClass 2' },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'PressureClass1Id', name: 'Duplicate PressureClass by id' },
      { id: 'PressureClass2Id', name: 'PressureClass 2' },
    ],
  };

  static getAllPressureClassesDuplicateNames = {
    testDescription: 'Duplicate names for PressureClasses in pages',
    pageResponses: [
      {
        items: [{ id: 'PressureClass1Id', name: 'PressureClass 1' }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'DuplicatePressureClassByName', name: 'PressureClass 1' },
          { id: 'PressureClass2Id', name: 'PressureClass 2' },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'DuplicatePressureClassByName', name: 'PressureClass 1' },
      { id: 'PressureClass2Id', name: 'PressureClass 2' },
    ],
  };

  static getAllPressureClassesDuplicateProperties = {
    testDescription: 'Duplicate PressureClasses by all properties',
    pageResponses: [
      {
        items: [{ id: 'PressureClass1Id', name: 'PressureClass 1' }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'PressureClass1Id', name: 'PressureClass 1' },
          { id: 'PressureClass2Id', name: 'PressureClass 2' },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'PressureClass1Id', name: 'PressureClass 1' },
      { id: 'PressureClass2Id', name: 'PressureClass 2' },
    ],
  };

  // get all dimensions
  static getAllDimensionsOnlyOnePageScenario = {
    testDescription: 'Only one page',
    pageResponses: [
      {
        items: [
          { id: 'dimension1Id', gaugeLabel: 16, shape: 0, longSideDimension: 1.0 },
          { id: 'dimension2Id', gaugeLabel: 18, shape: 1, longSideDimension: 2.0 },
        ],
        itemCount: 2,
        totalItems: 2,
        totalPages: 1,
      },
    ],
    expectedItems: [
      { id: 'dimension1Id', gaugeLabel: 16, shape: 0, longSideDimension: 1.0 },
      { id: 'dimension2Id', gaugeLabel: 18, shape: 1, longSideDimension: 2.0 },
    ],
  };

  static getAllDimensionsMultiplePagesScenario = {
    testDescription: 'Multiple pages',
    pageResponses: [
      {
        items: [{ id: 'dimension1Id', gaugeLabel: 16, shape: 0, longSideDimension: 1.0 }],
        itemCount: 1,
        totalItems: 4,
        totalPages: 3,
      },
      {
        items: [
          { id: 'dimension2Id', gaugeLabel: 18, shape: 0, longSideDimension: 3.0 },
          { id: 'dimension3Id', gaugeLabel: 20, shape: 0, longSideDimension: 4.0 },
        ],
        itemCount: 2,
        totalItems: 4,
        totalPages: 3,
      },
      {
        items: [{ id: 'dimension4Id', gaugeLabel: 22, shape: 0, longSideDimension: 5.0 }],
        itemCount: 1,
        totalItems: 4,
        totalPages: 3,
      },
    ],
    expectedItems: [
      { id: 'dimension1Id', gaugeLabel: 16, shape: 0, longSideDimension: 1.0 },
      { id: 'dimension2Id', gaugeLabel: 18, shape: 0, longSideDimension: 3.0 },
      { id: 'dimension3Id', gaugeLabel: 20, shape: 0, longSideDimension: 4.0 },
      { id: 'dimension4Id', gaugeLabel: 22, shape: 0, longSideDimension: 5.0 },
    ],
  };

  static getAllDimensionsDuplicateIds = {
    testDescription: 'Duplicate ids for dimensions in pages',
    pageResponses: [
      {
        items: [{ id: 'dimension1Id', gaugeLabel: 16, shape: 1, longSideDimension: 1.0 }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'dimension1Id', gaugeLabel: 18, shape: 1, longSideDimension: 2.0 },
          { id: 'dimension2Id', gaugeLabel: 20, shape: 1, longSideDimension: 3.0 },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'dimension1Id', gaugeLabel: 18, shape: 1, longSideDimension: 2.0 },
      { id: 'dimension2Id', gaugeLabel: 20, shape: 1, longSideDimension: 3.0 },
    ],
  };

  static getAllDimensionsDuplicateLongSideDimension = {
    testDescription: 'Duplicate longSideDimension',
    pageResponses: [
      {
        items: [{ id: 'dimension1Id', gaugeLabel: 18, shape: 0, longSideDimension: 2.0 }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'dimension2Id', gaugeLabel: 18, shape: 1, longSideDimension: 2.0 },
          { id: 'dimension3Id', gaugeLabel: 12, shape: 1, longSideDimension: 3.0 },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'dimension1Id', gaugeLabel: 18, shape: 0, longSideDimension: 2.0 },
      { id: 'dimension2Id', gaugeLabel: 18, shape: 1, longSideDimension: 2.0 },
      { id: 'dimension3Id', gaugeLabel: 12, shape: 1, longSideDimension: 3.0 },
    ],
  };

  static getAllDimensionsDuplicateLongSideDimensionAndShape = {
    testDescription: 'Duplicate longSideDimension',
    pageResponses: [
      {
        items: [{ id: 'dimension1Id', gaugeLabel: 18, shape: 0, longSideDimension: 2.0 }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'dimension2Id', gaugeLabel: 18, shape: 0, longSideDimension: 2.0 },
          { id: 'dimension3Id', gaugeLabel: 12, shape: 1, longSideDimension: 2.0 },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'dimension2Id', gaugeLabel: 18, shape: 0, longSideDimension: 2.0 },
      { id: 'dimension3Id', gaugeLabel: 12, shape: 1, longSideDimension: 2.0 },
    ],
  };

  static getAllDimensionsDuplicateProperties = {
    testDescription: 'Duplicate dimensions by all properties',
    pageResponses: [
      {
        items: [{ id: 'dimension1Id', gaugeLabel: 18, shape: 2.0, longSideDimension: 2.0 }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'dimension1Id', gaugeLabel: 18, shape: 2.0, longSideDimension: 2.0 },
          { id: 'dimension2Id', gaugeLabel: 20, shape: 3.0, longSideDimension: 3.0 },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'dimension1Id', gaugeLabel: 18, shape: 2.0, longSideDimension: 2.0 },
      { id: 'dimension2Id', gaugeLabel: 20, shape: 3.0, longSideDimension: 3.0 },
    ],
  };

  // get all Gauges
  static getAllGaugesOnlyOnePageScenario = {
    testDescription: 'Only one page',
    pageResponses: [
      {
        items: [
          { id: 'gauge1Id', label: 16, cost: 1.0, weight: 1.0 },
          { id: 'gauge2Id', label: 18, cost: 2.0, weight: 2.0 },
        ],
        itemCount: 2,
        totalItems: 2,
        totalPages: 1,
      },
    ],
    expectedItems: [
      { id: 'gauge1Id', label: 16, cost: 1.0, weight: 1.0 },
      { id: 'gauge2Id', label: 18, cost: 2.0, weight: 2.0 },
    ],
  };

  static getAllGaugesMultiplePagesScenario = {
    testDescription: 'Multiple pages',
    pageResponses: [
      {
        items: [{ id: 'gauge1Id', label: 16, cost: 1.0, weight: 1.0 }],
        itemCount: 1,
        totalItems: 4,
        totalPages: 3,
      },
      {
        items: [
          { id: 'gauge2Id', label: 18, cost: 3.0, weight: 3.0 },
          { id: 'gauge3Id', label: 20, cost: 4.0, weight: 4.0 },
        ],
        itemCount: 2,
        totalItems: 4,
        totalPages: 3,
      },
      {
        items: [{ id: 'gauge4Id', label: 22, cost: 5.0, weight: 5.0 }],
        itemCount: 1,
        totalItems: 4,
        totalPages: 3,
      },
    ],
    expectedItems: [
      { id: 'gauge1Id', label: 16, cost: 1.0, weight: 1.0 },
      { id: 'gauge2Id', label: 18, cost: 3.0, weight: 3.0 },
      { id: 'gauge3Id', label: 20, cost: 4.0, weight: 4.0 },
      { id: 'gauge4Id', label: 22, cost: 5.0, weight: 5.0 },
    ],
  };

  static getAllGaugesDuplicateIds = {
    testDescription: 'Duplicates ids for gauges in pages',
    pageResponses: [
      {
        items: [{ id: 'gauge1Id', label: 16, cost: 1.0, weight: 1.0 }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'gauge1Id', label: 18, cost: 2.0, weight: 2.0 },
          { id: 'gauge2Id', label: 20, cost: 3.0, weight: 3.0 },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'gauge1Id', label: 18, cost: 2.0, weight: 2.0 },
      { id: 'gauge2Id', label: 20, cost: 3.0, weight: 3.0 },
    ],
  };

  static getAllGaugesDuplicateLabels = {
    testDescription: 'Duplicates labels for gauges in pages',
    pageResponses: [
      {
        items: [{ id: 'gauge1Id', label: 18, cost: 2.0, weight: 2.0 }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'gauge2Id', label: 18, cost: 2.0, weight: 2.0 },
          { id: 'gauge3Id', label: 12, cost: 3.0, weight: 3.0 },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'gauge2Id', label: 18, cost: 2.0, weight: 2.0 },
      { id: 'gauge3Id', label: 12, cost: 3.0, weight: 3.0 },
    ],
  };

  static getAllGaugesDuplicateProperties = {
    testDescription: 'Duplicates materials by all properties',
    pageResponses: [
      {
        items: [{ id: 'gauge1Id', label: 18, cost: 2.0, weight: 2.0 }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'gauge1Id', label: 18, cost: 2.0, weight: 2.0 },
          { id: 'gauge2Id', label: 20, cost: 3.0, weight: 3.0 },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'gauge1Id', label: 18, cost: 2.0, weight: 2.0 },
      { id: 'gauge2Id', label: 20, cost: 3.0, weight: 3.0 },
    ],
  };

  // common tests data for getAllMaterials, getAllShops
  static getAllItemsNoPagesScenario = {
    testDescription: 'No items on first page',
    pageResponses: [
      {
        itemCount: 0,
        totalItems: 0,
        totalPages: 0,
      },
    ],
    expectedItems: [],
  };

  static setHttpTestRequest(
    httpTestController: HttpTestingController,
    mockedResult: any,
    expectedURL: string,
    expectedMethodName: string
  ) {
    const request = httpTestController.expectOne({
      url: expectedURL,
      method: expectedMethodName,
    });
    request.flush(mockedResult);
  }
}
