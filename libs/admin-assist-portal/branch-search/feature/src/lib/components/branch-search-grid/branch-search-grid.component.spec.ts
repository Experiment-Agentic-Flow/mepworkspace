import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BranchSearchGridComponent } from './branch-search-grid.component';
import { StateService } from '../../application-services/state.service';
import { BranchSearchGridConfig } from './configuration/branch-search-grid-config';
import { BranchSearchTranslocoLoadService } from '../../services/branch-search-transloco-load.service';
import { BehaviorSubject, of } from 'rxjs';
import { SortDirectionEnum } from '@hcworkspace/admin-assist-portal/app';
import { SortByPropertyEnum } from '../../enums/sort-by-property.enum';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { BranchSearchGridColumnDefinition } from './configuration/branch-search-grid-column-definition';

describe('BranchSearchGridComponent', () => {
  let component: BranchSearchGridComponent;
  let fixture: ComponentFixture<BranchSearchGridComponent>;
  
  let mockStateService: any;
  let mockGridConfig: any;
  let mockTranslocoService: any;

  const mockSearchResults$ = new BehaviorSubject<any>({ 
    totalItems: 0, 
    totalPages: 0,
    items: [
      {
        companyName: 'Test Company',
        tsoCompanyId: 123,
        companyStatus: 'Active'
      }
    ] 
  });
  const mockSearchRequest$ = new BehaviorSubject<any>({
    pagination: { pageNumber: 1, pageSize: 10 },
    sortBy: { property: SortByPropertyEnum.CompanyName, direction: SortDirectionEnum.Asc }
  });
  const mockIsTranslationLoaded$ = new BehaviorSubject<boolean>(true);

  beforeEach(async () => {
    mockStateService = {
      companySearchResults$: mockSearchResults$.asObservable(),
      companySearchRequest$: mockSearchRequest$.asObservable(),
      searchDistributorBranches: jest.fn()
    };

    mockGridConfig = {
      getGridOptions: jest.fn().mockReturnValue({
        stateStoring: { storageKey: 'test-storage-key' },
        columns: []
      })
    };

    mockTranslocoService = {
      isTranslationLoaded$: mockIsTranslationLoaded$.asObservable()
    };

    await TestBed.configureTestingModule({
      declarations: [BranchSearchGridComponent],
      providers: [
        { provide: StateService, useValue: mockStateService },
        { provide: BranchSearchTranslocoLoadService, useValue: mockTranslocoService }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).overrideComponent(BranchSearchGridComponent, {
      set: {
        providers: [
          { provide: BranchSearchGridConfig, useValue: mockGridConfig },
          { provide: BranchSearchGridColumnDefinition, useValue: {} }
        ]
      }
    }).compileComponents();

    fixture = TestBed.createComponent(BranchSearchGridComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should update totalItems and totalPages when search results change', () => {
      const mockResult = { totalItems: 100, totalPages: 10, items: [] };
      fixture.detectChanges();

      mockSearchResults$.next(mockResult);

      expect(component.totalItems).toBe(100);
      expect(component.totalPages).toBe(10);
    });

    it('should setup grid options when translations are loaded', () => {
      const setupSpy = jest.spyOn(component, 'setupGridOptions');
      fixture.detectChanges();

      mockIsTranslationLoaded$.next(true);

      expect(setupSpy).toHaveBeenCalled();
      expect(mockGridConfig.getGridOptions).toHaveBeenCalled();
    });
  });

  describe('Pagination and Sorting', () => {
    it('should update page number and call searchDistributorBranches onPaginationChangeEvent', () => {
      fixture.detectChanges();
      const newPage = 2;

      component.onPaginationChangeEvent({ currentPage: newPage, currentPageSize: 10 });

      expect(mockStateService.searchDistributorBranches).toHaveBeenCalledWith(
        expect.objectContaining({
          pagination: expect.objectContaining({ pageNumber: newPage })
        })
      );
    });

    it('should update page size and call searchDistributorBranches onPaginationChangeEvent', () => {
      fixture.detectChanges();
      const newSize = 50;

      component.onPaginationChangeEvent({ currentPage: 1, currentPageSize: newSize });
      
      expect(mockStateService.searchDistributorBranches).toHaveBeenCalledWith(
        expect.objectContaining({
          pagination: expect.objectContaining({ pageSize: newSize })
        })
      );
    });
  });

  describe('onOptionChanged', () => {
    it('should trigger search when sorting changes if grid has items', () => {
      fixture.detectChanges();
      
      const mockEvent = {
        name: 'sortOrder',
        component: {
          getVisibleColumns: () => [
            { dataField: 'companyName', sortOrder: 'asc' }
          ]
        }
      };

      component.totalItems = 1;
      component.onOptionChanged(mockEvent);

      expect(mockStateService.searchDistributorBranches).toHaveBeenCalledWith(
        expect.objectContaining({
          sortBy: { property: SortByPropertyEnum.CompanyName, direction: SortDirectionEnum.Asc }
        })
      );
    });

    it('should not trigger search when sorting changes if grid is empty', () => {
      fixture.detectChanges();
      
      const mockEvent = {
        name: 'sortOrder',
        component: {
          getVisibleColumns: () => [
            { dataField: 'companyName', sortOrder: 'asc' }
          ]
        }
      };

      component.totalItems = 0;
      component.onOptionChanged(mockEvent);

      expect(mockStateService.searchDistributorBranches).not.toHaveBeenCalled();
    });

    it('should setup grid options and assign onOptionChanged callback', () => {
      const mockOptions = { 
        onOptionChanged: null as any,
        stateStoring: { storageKey: 'test' } 
      };
      mockGridConfig.getGridOptions.mockReturnValue(mockOptions);

      const onOptionChangedSpy = jest.spyOn(component, 'onOptionChanged');

      component.setupGridOptions();

      expect(component.gridOptions).toBe(mockOptions);

      expect(typeof component.gridOptions.onOptionChanged).toBe('function');

      const dummyEvent = { name: 'test' } as any;
      component.gridOptions.onOptionChanged(dummyEvent);

      expect(onOptionChangedSpy).toHaveBeenCalledWith(dummyEvent);
    });

    it('should trigger search when e.fullName contains sortOrder', () => {
      fixture.detectChanges();
      const searchSpy = jest.spyOn(mockStateService, 'searchDistributorBranches');

      const mockEvent = {
        name: 'anyOtherName',
        fullName: 'columns[0].sortOrder',
        component: {
          getVisibleColumns: () => [{ dataField: 'companyName', sortOrder: 'asc' }]
        }
      };
    
      component.onOptionChanged(mockEvent);
    
      expect(searchSpy).toHaveBeenCalled();
    });

    it('should use SortDirectionEnum.Desc when sortOrder is desc', () => {
      fixture.detectChanges();
      const searchSpy = jest.spyOn(mockStateService, 'searchDistributorBranches');
        
      const mockEvent = {
        name: 'sortOrder',
        component: {
          getVisibleColumns: () => [
            { dataField: 'companyName', sortOrder: 'desc' }
          ]
        }
      };
    
      component.onOptionChanged(mockEvent);
    
      expect(searchSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          sortBy: expect.objectContaining({
            direction: SortDirectionEnum.Desc 
          })
        })
      );
    });

    it('should set default sorting when no column is explicitly sorted (else branch)', () => {
      const mockCachedRequest = { filter: 'some-filter' };
      const mockEvent = {
        name: 'sortOrder',
        component: {
          getVisibleColumns: jest.fn().mockReturnValue([
            { dataField: 'name', sortOrder: undefined } 
          ])
        }
      };
    
      (mockStateService.companySearchRequest$ as any) = of(mockCachedRequest);

      const searchSpy = jest.spyOn(mockStateService, 'searchDistributorBranches');
      const setupDataSourceSpy = jest.spyOn(component as any, 'setupDataSource');
    
      component.totalItems = 1;
      component.onOptionChanged(mockEvent);

      expect(searchSpy).toHaveBeenCalledWith({
        ...mockCachedRequest,
        sortBy: { 
          property: SortByPropertyEnum.CompanyName, 
          direction: SortDirectionEnum.Asc 
        }
      });
    
      expect(setupDataSourceSpy).toHaveBeenCalled();
    });
  });

  describe('openColumnChooser', () => {
    it('should emit openColumnChooserEvent if localStorage has state', () => {
      const storageKey = 'test-storage-key';
      const mockState = {
        columns: [{ name: 'col1', visible: true, visibleIndex: 0 }]
      };
      Storage.prototype.getItem = jest.fn().mockReturnValue(JSON.stringify(mockState));

      component.gridOptions.stateStoring.storageKey = storageKey;
      component.mepGrid = {
        gridOptions: {
          columns: [{ name: 'col1', dataField: 'companyName' }]
        }
      } as any;

      const emitSpy = jest.spyOn(component.openColumnChooserEvent, 'emit');
      
      component.openColumnChooser();

      expect(emitSpy).toHaveBeenCalled();
      expect(emitSpy).toHaveBeenCalledWith(expect.objectContaining({
        columnChooserConfig: expect.any(Object)
      }));
    });
  });

  it('should set dataSource to an empty array if result.items is missing', () => {
    component.gridOptions = { dataSource: undefined } as any;
    component.setupDataSource();


    const mockResultWithoutItems = {
      totalItems: 0,
      totalPages: 0,
      items: null 
    };

    mockSearchResults$.next(mockResultWithoutItems);

    expect(component.gridOptions.dataSource).toEqual([]);
    expect(component.isLoading).toBe(false);
  });

  describe('getSortFieldByDataField (via onOptionChanged)', () => {
    const sortCases = [
      { field: 'tsoCompanyId', expected: SortByPropertyEnum.TsoCompanyId },
      { field: 'tsoParentCompanyId', expected: SortByPropertyEnum.TsoParentCompanyId },
      { field: 'companyName', expected: SortByPropertyEnum.CompanyName },
      { field: 'companyStatus', expected: SortByPropertyEnum.CompanyStatus },
      { field: 'companyType', expected: SortByPropertyEnum.CompanyHierarchyLevel },
      { field: 'unknownField', expected: undefined },
    ];

    test.each(sortCases)(
      'should map dataField "$field" to SortByPropertyEnum "$expected"',
      ({ field, expected }) => {
        fixture.detectChanges();
        const searchSpy = jest.spyOn(mockStateService, 'searchDistributorBranches');

        const mockEvent = {
          name: 'sortOrder',
          component: {
            getVisibleColumns: () => [{ dataField: field, sortOrder: 'asc' }]
          }
        };

        component.totalItems = 1;
        component.onOptionChanged(mockEvent);

        expect(searchSpy).toHaveBeenCalledWith(
          expect.objectContaining({
            sortBy: expect.objectContaining({
              property: expected
            })
          })
        );
      }
    );
  });

  it('should unsubscribe on destroy', () => {
    const nextSpy = jest.spyOn((component as any).unsubscribe$, 'next');
    component.ngOnDestroy();
    expect(nextSpy).toHaveBeenCalled();
  });
});