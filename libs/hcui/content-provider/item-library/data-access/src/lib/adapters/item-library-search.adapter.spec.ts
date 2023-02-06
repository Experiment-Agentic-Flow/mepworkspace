import { TestBed } from '@angular/core/testing';
import { ItemLibrarySearchAdapter } from './item-library-search.adapter';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ItemLibrarySearchService } from '../services/item-library-search.service';
import { MyContentDataAccessConfig } from '../config/my-content-access.config';
import { of } from 'rxjs';

describe('ItemLibrarySearchAdapter', () => {
  const config: MyContentDataAccessConfig = {
    itemLibraryURI: 'http://Test-ItemLibrary',
    itemManagerFolderURI: 'http://Test-ItemLibrary/folders',
    favoriteURI: 'http://Test-Favorite',
  };
  const itemLibrarySearchServiceStub = <ItemLibrarySearchService>{
    search(searchWords: string, currentFolderId: string) {},
    getChildFolders(filterKey?: string) {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ItemLibrarySearchAdapter,
        { provide: MyContentDataAccessConfig, useFactory: () => config },
        { provide: ItemLibrarySearchService, useFactory: () => itemLibrarySearchServiceStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(ItemLibrarySearchAdapter);
    expect(subject).toBeDefined();
  });

  it('should be configured to support category search', () => {
    const subject = TestBed.inject(ItemLibrarySearchAdapter) as ItemLibrarySearchAdapter;
    expect(subject.filterCategoriesSupported).toEqual(true);
  });

  it('should be configured to return perform client side paging', () => {
    const subject = TestBed.inject(ItemLibrarySearchAdapter) as ItemLibrarySearchAdapter;
    expect(subject.paginationMode).toEqual('client');
  });

  describe('Keyword Search', () => {
    it('should be configured to support keyword search', () => {
      const subject = TestBed.inject(ItemLibrarySearchAdapter);
      expect(subject.keywordSearchSupported).toEqual(true);
    });
  });

  describe('Search', () => {
    it('should set the filterKey to the value of the last filter in the list then perform a keyword search', () => {
      const mockItemLibrarySearchService = TestBed.inject(ItemLibrarySearchService) as ItemLibrarySearchService;
      mockItemLibrarySearchService.search = jasmine
        .createSpy('search')
        .and.returnValue(of([{ description: 'Test item' }]));

      const subject = TestBed.inject(ItemLibrarySearchAdapter) as ItemLibrarySearchAdapter;

      // Act
      const emits = [];
      subject
        .runSearchQuery({
          searchTerm: 'search-term',
          filters: <any>[{ filterKey: 'test1' }, { filterKey: 'test2' }],
        })
        .subscribe((results) => emits.push(results));

      // Assert
      expect(mockItemLibrarySearchService.search).toHaveBeenCalledWith('search-term', 'test2');
      expect(emits[0]).toEqual({ data: [{ description: 'Test item' }] });
    });

    it('should set the filterKey to null if filters is null then perform a keyword search', () => {
      const mockItemLibrarySearchService = TestBed.inject(ItemLibrarySearchService) as ItemLibrarySearchService;
      mockItemLibrarySearchService.search = jasmine
        .createSpy('search')
        .and.returnValue(of([{ description: 'Test item' }]));

      const subject = TestBed.inject(ItemLibrarySearchAdapter) as ItemLibrarySearchAdapter;

      // Act
      const emits = [];
      subject
        .runSearchQuery({
          searchTerm: 'search-term',
        })
        .subscribe((results) => emits.push(results));

      // Assert
      expect(mockItemLibrarySearchService.search).toHaveBeenCalledWith('search-term', null);
      expect(emits[0]).toEqual({ data: [{ description: 'Test item' }] });
    });

    it('should set the filterKey to null if filters length is 0 then perform a keyword search', () => {
      const mockItemLibrarySearchService = TestBed.inject(ItemLibrarySearchService) as ItemLibrarySearchService;
      mockItemLibrarySearchService.search = jasmine
        .createSpy('search')
        .and.returnValue(of([{ description: 'Test item' }]));

      const subject = TestBed.inject(ItemLibrarySearchAdapter) as ItemLibrarySearchAdapter;

      // Act
      const emits = [];
      subject
        .runSearchQuery({
          searchTerm: 'search-term',
          filters: [],
        })
        .subscribe((results) => emits.push(results));

      // Assert
      expect(mockItemLibrarySearchService.search).toHaveBeenCalledWith('search-term', null);
      expect(emits[0]).toEqual({ data: [{ description: 'Test item' }] });
    });
  });

  describe('loadFilterCategories', () => {
    it('should call getchildfolders with no argument and return child folders', () => {
      const mockItemLibrarySearchService = TestBed.inject(ItemLibrarySearchService) as ItemLibrarySearchService;
      mockItemLibrarySearchService.getChildFolders = jasmine.createSpy('getChildFolders').and.returnValue(
        of([
          {
            name: 'Test folder',
            id: '12345',
            isItemList: false,
          },
        ])
      );

      const subject = TestBed.inject(ItemLibrarySearchAdapter) as ItemLibrarySearchAdapter;

      // Act
      const emits = [];
      subject.loadFilterCategories().subscribe((results) => emits.push(results));

      // Assert
      expect(mockItemLibrarySearchService.getChildFolders).toHaveBeenCalledWith();
      expect(emits[0][0].filterKey).toEqual('12345');
      expect(emits[0][0].filterHeading).toEqual('Test folder');
      expect(emits[0][0].hasChildren).toEqual(true);
    });

    it('should set hasChildren to false if returned folder is an itemlist', () => {
      const mockItemLibrarySearchService = TestBed.inject(ItemLibrarySearchService) as ItemLibrarySearchService;
      mockItemLibrarySearchService.getChildFolders = jasmine.createSpy('getChildFolders').and.returnValue(
        of([
          {
            name: 'Test folder',
            id: '12345',
            isItemList: true,
          },
        ])
      );

      const subject = TestBed.inject(ItemLibrarySearchAdapter) as ItemLibrarySearchAdapter;

      // Act
      const emits = [];
      subject.loadFilterCategories().subscribe((results) => emits.push(results));

      // Assert
      expect(mockItemLibrarySearchService.getChildFolders).toHaveBeenCalledWith();
      expect(emits[0][0].filterKey).toEqual('12345');
      expect(emits[0][0].filterHeading).toEqual('Test folder');
      expect(emits[0][0].hasChildren).toEqual(false);
    });
  });

  describe('loadFilterSubCategories', () => {
    it('should call getchildfolders with the filterKey parameter and return child folders', () => {
      const mockItemLibrarySearchService = TestBed.inject(ItemLibrarySearchService) as ItemLibrarySearchService;
      mockItemLibrarySearchService.getChildFolders = jasmine.createSpy('getChildFolders').and.returnValue(
        of([
          {
            name: 'Test folder',
            id: '12345',
            isItemList: false,
          },
        ])
      );

      const subject = TestBed.inject(ItemLibrarySearchAdapter) as ItemLibrarySearchAdapter;

      // Act
      const emits = [];
      subject.loadFilterSubCategories('45678', '').subscribe((results) => emits.push(results));

      // Assert
      expect(mockItemLibrarySearchService.getChildFolders).toHaveBeenCalledWith('45678');
      expect(emits[0][0].filterKey).toEqual('12345');
      expect(emits[0][0].filterHeading).toEqual('Test folder');
      expect(emits[0][0].hasChildren).toEqual(true);
    });

    it('should set hasChildren to false if returned folder is an itemlist', () => {
      const mockItemLibrarySearchService = TestBed.inject(ItemLibrarySearchService) as ItemLibrarySearchService;
      mockItemLibrarySearchService.getChildFolders = jasmine.createSpy('getChildFolders').and.returnValue(
        of([
          {
            name: 'Test folder',
            id: '12345',
            isItemList: true,
          },
        ])
      );

      const subject = TestBed.inject(ItemLibrarySearchAdapter) as ItemLibrarySearchAdapter;

      // Act
      const emits = [];
      subject.loadFilterSubCategories('45678', '').subscribe((results) => emits.push(results));

      // Assert
      expect(mockItemLibrarySearchService.getChildFolders).toHaveBeenCalledWith('45678');
      expect(emits[0][0].filterKey).toEqual('12345');
      expect(emits[0][0].filterHeading).toEqual('Test folder');
      expect(emits[0][0].hasChildren).toEqual(false);
    });
  });

  describe('Results Filtering', () => {
    it('should be configured to not support results filtering', () => {
      const subject = TestBed.inject(ItemLibrarySearchAdapter);
      expect(subject.resultsFilteringSupported).toEqual(false);
    });
  });
});
