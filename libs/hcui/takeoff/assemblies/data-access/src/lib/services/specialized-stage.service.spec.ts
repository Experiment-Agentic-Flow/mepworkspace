import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { LIST_MANAGEMENT_BASE_URI } from '@hcworkspace/shared/content/list-management/tokens';
import { ASSEMBLY_BASE_URI } from '@hcworkspace/shared/estimating/content/assembly-library/tokens';
import { SpecializedStageService } from './specialized-stage.service';

describe('SpecializedStageService', () => {
  let subject: SpecializedStageService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    jest.clearAllMocks();

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        SpecializedStageService,
        { provide: LIST_MANAGEMENT_BASE_URI, useFactory: () => 'http://list-management.service' },
        { provide: ASSEMBLY_BASE_URI, useFactory: () => 'http://assembly.service' },
      ],
    });

    subject = TestBed.inject(SpecializedStageService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created when injected', () => {
    expect(subject).toBeTruthy();
  });

  describe('getListItems', () => {
    it('should return list items when API returns data', () => {
      // Arrange
      const listId = 'list-123';
      const expectedItems = [{ id: 'item-1' }, { id: 'item-2' }];
      let emittedResult;

      // Act
      subject.getListItems(listId).subscribe((result) => {
        emittedResult = result;
      });

      // Assert
      const request = httpTestingController.expectOne(
        'http://list-management.service/contentlist/lists/list-123/items'
      );
      expect(request.request.method).toEqual('GET');
      request.flush({ data: expectedItems });

      expect(emittedResult).toEqual(expectedItems);
    });
  });

  describe('getSeededAssemblies', () => {
    it('should return empty result when API response is null', () => {
      // Arrange
      let emittedResult;

      // Act
      subject.getSeededAssemblies('list-123', 1, 100).subscribe((result) => {
        emittedResult = result;
      });

      // Assert
      const request = httpTestingController.expectOne(
        'http://assembly.service/seededassemblies?ListId=list-123&PageNumber=1&PageSize=100'
      );
      expect(request.request.method).toEqual('GET');
      request.flush(null);

      expect(emittedResult).toEqual({ totalItems: 0, items: [] });
    });

    it('should return empty result when API reports zero totalItems', () => {
      // Arrange
      let emittedResult;

      // Act
      subject.getSeededAssemblies('list-123', 2, 50).subscribe((result) => {
        emittedResult = result;
      });

      // Assert
      const request = httpTestingController.expectOne(
        'http://assembly.service/seededassemblies?ListId=list-123&PageNumber=2&PageSize=50'
      );
      expect(request.request.method).toEqual('GET');
      request.flush({ totalItems: 0, items: [{ id: 'ignored' }] });

      expect(emittedResult).toEqual({ totalItems: 0, items: [] });
    });

    it('should map seeded assemblies when API returns items', () => {
      // Arrange
      let emittedResult;

      // Act
      subject.getSeededAssemblies('list-abc', 3).subscribe((result) => {
        emittedResult = result;
      });

      // Assert
      const request = httpTestingController.expectOne(
        'http://assembly.service/seededassemblies?ListId=list-abc&PageNumber=3&PageSize=100'
      );
      expect(request.request.method).toEqual('GET');
      request.flush({
        totalItems: 1,
        items: [
          {
            id: 'assembly-1',
            description: 'MC Cable',
            assemblyCategory: AssemblyCategory.SpecializedAccessories,
          },
        ],
      });

      expect(emittedResult).toEqual({
        totalItems: 1,
        items: [
          {
            assemblyId: 'assembly-1',
            name: 'MC Cable',
            assemblyCategory: AssemblyCategory.SpecializedAccessories,
          },
        ],
      });
    });
  });
});
