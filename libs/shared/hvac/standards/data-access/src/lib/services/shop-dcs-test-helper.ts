import { HttpTestingController } from '@angular/common/http/testing';
export class ShopDcsTestHelper {
  // Get shops scenarios 
  static getAllShopsOnlyOnePageScenario = {
    testDescription: 'Only one page',
    pageResponses: [{
      items: [
        { 'id': 'shop1Id', 'name': 'Shop 1', currency: "USD" },
        { 'id': 'shop2Id', 'name': 'Shop 2', currency: "CHF" }
      ],
      itemCount: 1,
      totalItems: 1,
      totalPages: 1
    }],
    expectedItems: [
      { 'id': 'shop1Id', 'name': 'Shop 1', currency: "USD" },
      { 'id': 'shop2Id', 'name': 'Shop 2', currency: "CHF" }
    ]
  };

  static getAllShopsMultiplePagesScenario = {
    testDescription: 'Multiple pages',
    pageResponses: [{
      items: [{ 'id': 'shop1Id', 'name': 'Shop 1', currency: "USD" }],
      itemCount: 1,
      totalItems: 4,
      totalPages: 3
    },
    {
      items: [
        { 'id': 'shop2Id', 'name': 'Shop 2', currency: "CHF" },
        { 'id': 'shop3Id', 'name': 'Shop 3', currency: "GBP" }
      ],
      itemCount: 2,
      totalItems: 4,
      totalPages: 3
    },
    {
      items: [{ 'id': 'shop4Id', 'name': 'Shop 4', currency: "CHF" }],
      itemCount: 1,
      totalItems: 4,
      totalPages: 3
    }
    ],
    expectedItems: [
      { 'id': 'shop1Id', 'name': 'Shop 1', currency: "USD" },
      { 'id': 'shop2Id', 'name': 'Shop 2', currency: "CHF" },
      { 'id': 'shop3Id', 'name': 'Shop 3', currency: "GBP" },
      { 'id': 'shop4Id', 'name': 'Shop 4', currency: "CHF" }
    ]
  };

  static getAllShopsDuplicateIds = {
    testDescription: 'Duplicates ids for shops in pages',
    pageResponses: [{
      items: [{ 'id': 'shop1Id', 'name': 'Shop 1', currency: "USD" }],
      itemCount: 1,
      totalItems: 3,
      totalPages: 2
    },
    {
      items: [
        { 'id': 'shop1Id', 'name': 'Duplicate shop by id', currency: "CHF" },
        { 'id': 'shop2Id', 'name': 'Shop 2', currency: "GBP" }
      ],
      itemCount: 2,
      totalItems: 3,
      totalPages: 2
    }],
    expectedItems: [
      { 'id': 'shop1Id', 'name': 'Duplicate shop by id', currency: "CHF" },
      { 'id': 'shop2Id', 'name': 'Shop 2', currency: "GBP" }
    ]
  };

  static getAllShopsDuplicateNames = {
    testDescription: 'Duplicates names for shops in pages',
    pageResponses: [{
      items: [{ 'id': 'shop1Id', 'name': 'Shop 1', currency: "USD" }],
      itemCount: 1,
      totalItems: 3,
      totalPages: 2
    },
    {
      items: [
        { 'id': 'DuplicateShopByName', 'name': 'Shop 1', currency: "CHF" },
        { 'id': 'shop2Id', 'name': 'Shop 2', currency: "GBP" }
      ],
      itemCount: 2,
      totalItems: 3,
      totalPages: 2
    }],
    expectedItems: [
      { 'id': 'DuplicateShopByName', 'name': 'Shop 1', currency: "CHF" },
      { 'id': 'shop2Id', 'name': 'Shop 2', currency: "GBP" }
    ]
  };

  static getAllShopsDuplicateProperties = {
    testDescription: 'Duplicates shops by all properties',
    pageResponses: [{
      items: [{ 'id': 'shop1Id', 'name': 'Shop 1', currency: "USD" }],
      itemCount: 1,
      totalItems: 3,
      totalPages: 2
    },
    {
      items: [
        { 'id': 'shop1Id', 'name': 'Shop 1', currency: "USD" },
        { 'id': 'shop2Id', 'name': 'Shop 2', currency: "GBP" }
      ],
      itemCount: 2,
      totalItems: 3,
      totalPages: 2
    }],
    expectedItems: [
      { 'id': 'shop1Id', 'name': 'Shop 1', currency: "USD" },
      { 'id': 'shop2Id', 'name': 'Shop 2', currency: "GBP" }
    ]
  };

  static getAllShopsNoPagesScenario = {
    testDescription: 'No items on first page',
    pageResponses: [{
      itemCount: 0,
      totalItems: 0,
      totalPages: 0
    }],
    expectedItems: []
  };

  static setHttpTestRequest(httpTestController: HttpTestingController, mockedResult: any, expectedURL: string, expectedMethodName: string) {
    const request = httpTestController.expectOne({
      url: expectedURL,
      method: expectedMethodName,
    });
    request.flush(mockedResult);
  }
}
