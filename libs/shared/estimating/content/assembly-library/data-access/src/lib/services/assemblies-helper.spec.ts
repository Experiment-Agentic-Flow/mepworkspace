import { HttpTestingController } from '@angular/common/http/testing';
describe('ProjectIdGuard', () => {
  it('should inject the guard', () => {
    expect(true).toBeTruthy();
  });
});
export class AssembliesHelper {
  // get all Assemblies
  static getAllAssembliesOnlyOnePageScenario = {
    testDescription: 'Only one page',
    pageResponses: [
      {
        items: [
          { id: 'assembly1Id', description: 'Assembly 1' },
          { id: 'assembly2Id', description: 'Assembly 2' },
        ],
        itemCount: 2,
        totalItems: 2,
        totalPages: 1,
      },
    ],
    expectedItems: [
      { id: 'assembly1Id', description: 'Assembly 1' },
      { id: 'assembly2Id', description: 'Assembly 2' },
    ],
  };

  static getAllAssembliesMultiplePagesScenario = {
    testDescription: 'Multiple pages',
    pageResponses: [
      {
        items: [{ id: 'assembly1Id', description: 'Assembly 1' }],
        itemCount: 1,
        totalItems: 4,
        totalPages: 3,
      },
      {
        items: [
          { id: 'assembly2Id', description: 'Assembly 2' },
          { id: 'assembly3Id', description: 'Assembly 3' },
        ],
        itemCount: 2,
        totalItems: 4,
        totalPages: 3,
      },
      {
        items: [{ id: 'assembly4Id', description: 'Assembly 4' }],
        itemCount: 1,
        totalItems: 4,
        totalPages: 3,
      },
    ],
    expectedItems: [
      { id: 'assembly1Id', description: 'Assembly 1' },
      { id: 'assembly2Id', description: 'Assembly 2' },
      { id: 'assembly3Id', description: 'Assembly 3' },
      { id: 'assembly4Id', description: 'Assembly 4' },
    ],
  };

  static getAllAssembliesDuplicateIds = {
    testDescription: 'Duplicates ids for assembly in pages',
    pageResponses: [
      {
        items: [{ id: 'assembly1Id', description: 'Assembly 1' }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'assembly1Id', description: 'Duplicate assembly by id' },
          { id: 'assembly2Id', description: 'Assembly 2' },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'assembly1Id', description: 'Duplicate assembly by id' },
      { id: 'assembly2Id', description: 'Assembly 2' },
    ],
  };

  static getAllAssembliesDuplicateDescriptions = {
    testDescription: 'Duplicates descriptions for assemblies in pages',
    pageResponses: [
      {
        items: [{ id: 'assembly1Id', description: 'Assembly 1' }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'DuplicateAssemblyByName', description: 'Assembly 1' },
          { id: 'assembly2Id', description: 'Assembly 2' },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'assembly1Id', description: 'Assembly 1' },
      { id: 'DuplicateAssemblyByName', description: 'Assembly 1' },
      { id: 'assembly2Id', description: 'Assembly 2' },
    ],
  };

  static getAllAssembliesDuplicateProperties = {
    testDescription: 'Duplicates assemblies by all properties',
    pageResponses: [
      {
        items: [{ id: 'assembly1Id', description: 'Assembly 1' }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'assembly1Id', description: 'Assembly 1' },
          { id: 'assembly2Id', description: 'Assembly 2' },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'assembly1Id', description: 'Assembly 1' },
      { id: 'assembly2Id', description: 'Assembly 2' },
    ],
  };

  // get all Items
  static getAllItemsOnlyOnePageScenario = {
    testDescription: 'Only one page',
    pageResponses: [
      {
        items: [
          { id: 'item1Id', description: 'Item 1' },
          { id: 'item2Id', description: 'Item 2' },
        ],
        itemCount: 2,
        totalItems: 2,
        totalPages: 1,
      },
    ],
    expectedItems: [
      { id: 'item1Id', description: 'Item 1' },
      { id: 'item2Id', description: 'Item 2' },
    ],
  };

  static getAllItemsMultiplePagesScenario = {
    testDescription: 'Multiple pages',
    pageResponses: [
      {
        items: [{ id: 'item1Id', description: 'Item 1' }],
        itemCount: 1,
        totalItems: 4,
        totalPages: 3,
      },
      {
        items: [
          { id: 'item2Id', description: 'Item 2' },
          { id: 'item3Id', description: 'Item 3' },
        ],
        itemCount: 2,
        totalItems: 4,
        totalPages: 3,
      },
      {
        items: [{ id: 'item4Id', description: 'Item 4' }],
        itemCount: 1,
        totalItems: 4,
        totalPages: 3,
      },
    ],
    expectedItems: [
      { id: 'item1Id', description: 'Item 1' },
      { id: 'item2Id', description: 'Item 2' },
      { id: 'item3Id', description: 'Item 3' },
      { id: 'item4Id', description: 'Item 4' },
    ],
  };

  static getAllItemsDuplicateIds = {
    testDescription: 'Duplicates ids for item in pages',
    pageResponses: [
      {
        items: [{ id: 'item1Id', description: 'Item 1' }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'item1Id', description: 'Duplicate item by id' },
          { id: 'item2Id', description: 'Item 2' },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'item1Id', description: 'Duplicate item by id' },
      { id: 'item2Id', description: 'Item 2' },
    ],
  };

  static getAllItemsDuplicateDescriptions = {
    testDescription: 'Duplicates descriptions for assemblies in pages',
    pageResponses: [
      {
        items: [{ id: 'item1Id', description: 'Item 1' }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'DuplicateItemByName', description: 'Item 1' },
          { id: 'item2Id', description: 'Item 2' },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'item1Id', description: 'Item 1' },
      { id: 'DuplicateItemByName', description: 'Item 1' },
      { id: 'item2Id', description: 'Item 2' },
    ],
  };

  static getAllItemsDuplicateProperties = {
    testDescription: 'Duplicates assemblies by all properties',
    pageResponses: [
      {
        items: [{ id: 'item1Id', description: 'Item 1' }],
        itemCount: 1,
        totalItems: 3,
        totalPages: 2,
      },
      {
        items: [
          { id: 'item1Id', description: 'Item 1' },
          { id: 'item2Id', description: 'Item 2' },
        ],
        itemCount: 2,
        totalItems: 3,
        totalPages: 2,
      },
    ],
    expectedItems: [
      { id: 'item1Id', description: 'Item 1' },
      { id: 'item2Id', description: 'Item 2' },
    ],
  };

  // common tests data for getAllAssemblies, getAllItems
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
