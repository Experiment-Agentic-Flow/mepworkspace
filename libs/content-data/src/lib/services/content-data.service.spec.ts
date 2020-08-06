import { GridColumn } from './../models/grid-column.model';
import { TestBed } from '@angular/core/testing';
import { ContentDataService } from './content-data.service';
import { TicksheetService } from '@hcworkspace/persist';
import { of, throwError } from 'rxjs';
import { LogsFacade } from '@hcworkspace/logger';
import { StateService } from '../application-services/state.service';
import { take } from 'rxjs/operators';
import { LuckinsSearchService, LuckinsDataFilter } from '@hcworkspace/shared/content-providers/luckins/data-access';
import { FittingDataFilter } from '../models/fitting-data-filter.model';

describe('ContentDataService', () => {
  let ticksheetServiceStub: TicksheetService;
  let luckinsSearchServiceStub: LuckinsSearchService;
  let logsFacadeStub: LogsFacade;
  let contentDataStateServiceStub: StateService;

  beforeEach(() => {
    logsFacadeStub = <any>{
      saveLog() {
        return of();
      }
    };

    contentDataStateServiceStub = <any>{
      isUkLicense$: of(),
      isEUContent$: of()
    };

    ticksheetServiceStub = <any>{
      getContentData() {
        return of();
      },
      addBDItem() {},
      getColumns() {
        return of();
      }
    };

    luckinsSearchServiceStub = <any>{
      search() {
        return of();
      },
      getColumns() {
        return of();
      },
      getItemDetails() {
        return of();
      },
      lookupItems() {
        return of();
      },
      getItemPrice() {
        return of();
      },
      checkForPriceUpdate() {
        return of();
      }
    };

    TestBed.configureTestingModule({
      providers: [
        ContentDataService,
        { provide: LogsFacade, useValue: logsFacadeStub },
        { provide: TicksheetService, useValue: ticksheetServiceStub },
        { provide: LuckinsSearchService, useValue: luckinsSearchServiceStub },
        { provide: StateService, useValue: contentDataStateServiceStub }
      ]
    }).compileComponents();
  });

  it('should create', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    expect(service).toBeTruthy();
  });

  it('should getContentData() from TicksheetService when NOT using a UK/CH license', () => {
    const ticksheetService = TestBed.get(TicksheetService);

    const stateService: StateService = TestBed.get(StateService);
    stateService.isEUContent$ = of(false);

    const ticksheetServiceSpy = spyOn(ticksheetService, 'getContentData').and.returnValue(of(true));
    const emits = [];

    const service: ContentDataService = TestBed.get(ContentDataService);

    service.getContentData((<any>{}) as FittingDataFilter).subscribe(value => {
      emits.push(value);
      expect(ticksheetServiceSpy).toHaveBeenCalled();
    });

    expect(emits).toEqual([true]);
  });

  it('should getContentData() from LuckinsSearchService when using a UK/CH license', () => {
    const luckinsSearch = TestBed.get(LuckinsSearchService);

    const stateService: StateService = TestBed.get(StateService);
    stateService.isEUContent$ = of(true);
    const luckinsSearchSpy = spyOn(luckinsSearch, 'search').and.returnValue(of(true));
    const emits = [];

    const service: ContentDataService = TestBed.get(ContentDataService);
    service.getContentData((<any>{}) as LuckinsDataFilter).subscribe(value => {
      emits.push(value);
      expect(luckinsSearchSpy).toHaveBeenCalled();
    });

    expect(emits).toEqual([true]);
  });

  it('should getGridColumns() from LuckinsSearchService when using a UK/CH license', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const luckinsService = TestBed.get(LuckinsSearchService);

    const stateService: StateService = TestBed.get(StateService);
    stateService.isEUContent$ = of(true);
    const luckinsSearchSpy = spyOn(luckinsService, 'getColumns').and.returnValue(
      of([{ caption: 'col1', dataField: 'field1' }, { caption: 'col2', dataField: 'field2' }])
    );

    let columns: GridColumn[] = [];

    service.getGridColumns().subscribe(c => (columns = c));

    expect(luckinsSearchSpy).toHaveBeenCalledTimes(1);
    expect(columns.length).toBe(2);
  });

  it('should getGridColumns() from TicksheetService when using a non-UK/CH license', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const luckinsService = TestBed.get(LuckinsSearchService);
    const ticksheetService = TestBed.get(TicksheetService);

    const stateService: StateService = TestBed.get(StateService);
    stateService.isEUContent$ = of(false);

    const luckinsSearchSpy = spyOn(luckinsService, 'getColumns');
    const ticksheetServiceSpy = spyOn(ticksheetService, 'getColumns').and.returnValue(
      of([{ caption: 'MyColumn', dataField: 'MyFieldData' }])
    );

    let columns: GridColumn[] = [];

    service.getGridColumns().subscribe(c => (columns = c));

    expect(luckinsSearchSpy).toHaveBeenCalledTimes(0);
    expect(ticksheetServiceSpy).toHaveBeenCalledTimes(1);
    expect(columns.length).toBe(1);
  });

  it('should getItemDetails() from LuckinsSearchService when using a UK/CH license', () => {
    const luckinsService = TestBed.get(LuckinsSearchService);

    const stateService: StateService = TestBed.get(StateService);
    stateService.isEUContent$ = of(true);
    const luckinsServiceSpy = spyOn(luckinsService, 'getItemDetails').and.returnValue(of(true));

    const service: ContentDataService = TestBed.get(ContentDataService);
    const emits = [];

    service.getItemDetails('1234').subscribe(value => {
      emits.push(value);
      expect(luckinsServiceSpy).toHaveBeenCalled();
    });

    expect(emits.length).toBe(1);
    expect(emits).toEqual([true]);
  });

  it('getItemDetails() should return EMPTY when using a US license ', () => {
    const luckinsService = TestBed.get(LuckinsSearchService);
    const service: ContentDataService = TestBed.get(ContentDataService);
    const stateService: StateService = TestBed.get(StateService);

    stateService.isEUContent$ = of(false);
    const luckinsServiceSpy = spyOn(luckinsService, 'getItemDetails');

    const emits = [];
    service.getItemDetails('1234').subscribe(item => {
      emits.push(item);
    });

    expect(emits.length).toBe(0);
    expect(luckinsServiceSpy).toHaveBeenCalledTimes(0);
  });

  it('should catchError when trying to getItemDetails() from LuckinsSearchService', () => {
    const luckinsService = TestBed.get(LuckinsSearchService);
    const logsFacade = TestBed.get(LogsFacade);
    const handleErrorSpy = spyOn(logsFacade, 'saveLog');

    const stateService: StateService = TestBed.get(StateService);
    stateService.isEUContent$ = of(true);

    const errorMessage = { message: 'Server error' };
    const luckinsServiceSpy = spyOn(luckinsService, 'getItemDetails').and.returnValue(throwError(errorMessage));

    const service: ContentDataService = TestBed.get(ContentDataService);

    const errors = [];
    service.getItemDetails('1234').subscribe({
      error: value => {
        errors.push(true);
      }
    });

    expect(errors).toEqual([true]);
    expect(luckinsServiceSpy).toHaveBeenCalled();
    expect(handleErrorSpy).toHaveBeenCalledWith(`get Item Details failed: ${errorMessage.message}`, 'error');
  });

  it('should catchError when trying to getGridColumns() from LuckinsSearchService', () => {
    const luckinsService = TestBed.get(LuckinsSearchService);
    const logsFacade = TestBed.get(LogsFacade);
    const handleErrorSpy = spyOn(logsFacade, 'saveLog');

    const stateService: StateService = TestBed.get(StateService);
    stateService.isEUContent$ = of(true);

    const errorMessage = { message: 'Error when trying to get the columns' };
    const luckinsServiceSpy = spyOn(luckinsService, 'getColumns').and.returnValue(throwError(errorMessage));

    const service: ContentDataService = TestBed.get(ContentDataService);

    const errors = [];
    service.getGridColumns().subscribe({
      error: value => {
        errors.push(true);
      }
    });

    expect(errors).toEqual([true]);
    expect(handleErrorSpy).toHaveBeenCalledWith(`get GridColumns failed: ${errorMessage.message}`, 'error');
    expect(luckinsServiceSpy).toHaveBeenCalled();
  });

  it('should catchError when trying to getContentData() from LuckinsSearchService', () => {
    const luckinsService = TestBed.get(LuckinsSearchService);
    const logsFacade = TestBed.get(LogsFacade);
    const handleErrorSpy = spyOn(logsFacade, 'saveLog');

    const stateService: StateService = TestBed.get(StateService);
    stateService.isEUContent$ = of(true);

    const errorMessage = { message: 'Server error message' };
    const luckinsServiceSpy = spyOn(luckinsService, 'search').and.returnValue(throwError(errorMessage));

    const service: ContentDataService = TestBed.get(ContentDataService);

    const errors = [];
    service.getContentData(<any>{}).subscribe({
      error: value => {
        errors.push(true);
      }
    });
    expect(errors).toEqual([true]);
    expect(handleErrorSpy).toHaveBeenCalledWith(`get ContentData failed: ${errorMessage.message}`, 'error');
    expect(luckinsServiceSpy).toHaveBeenCalled();
  });

  it('should set value to onItemToSearch when searchItemProvided is called', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const ITEM = 'testValue';

    service.searchItemProvided(ITEM);

    const emits = [];
    service.onItemToSearch$.subscribe(message => {
      emits.push(message);
    });
    expect(emits[0]).toEqual(ITEM);
  });

  it('should set value to jobItemStatus$ when setJobItemStatus is called', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const ITEM = true;

    service.setJobItemStatus(ITEM);

    const emits = [];
    service.jobItemStatus$.subscribe(message => {
      emits.push(message);
    });
    expect(emits[0]).toEqual(ITEM);
  });

  it('should set value to searchItemStatus$ when setSearchItemStatus is called', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const ITEM = true;

    service.setSearchItemStatus(ITEM);

    const emits = [];
    service.searchItemStatus$.subscribe(message => {
      emits.push(message);
    });
    expect(emits[0]).toEqual(ITEM);
  });

  it('should set value to showItemDetails$ when showItemDetails is called', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const status = true;

    service.showItemDetails(status);

    const emits = [];
    service.showItemDetails$.subscribe(message => {
      emits.push(message);
    });
    expect(emits[0]).toEqual(status);
  });

  it('should set value to showDetailsSpinner$ when showDetailsSpinner is called', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const ITEM = true;

    service.showDetailsSpinner(ITEM);

    const emits = [];
    service.showDetailsSpinner$.subscribe(message => {
      emits.push(message);
    });
    expect(emits[0]).toEqual(ITEM);
  });

  it('should set value to showGridSpinner$ when showGridSpinner is called', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const ITEM = true;

    service.showGridSpinner(ITEM);

    const emits = [];
    service.showGridSpinner$.subscribe(message => {
      emits.push(message);
    });
    expect(emits[0]).toEqual(ITEM);
  });

  it('should set value to noDataGridText$ when setNoDataGridText is called', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const ITEM = 'testValue';

    service.setNoDataGridText(ITEM);

    const emits = [];
    service.noDataGridText$.subscribe(message => {
      emits.push(message);
    });
    expect(emits[0]).toEqual(ITEM);
  });

  it('should emit a new value for fittingIdSource when there is a US license', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const stateService: StateService = TestBed.get(StateService);

    stateService.isEUContent$ = of(false);
    const id = 'US123';

    service.setItemEntryId(id);

    expect(service.fittingId$).toBeDefined();
    service.fittingId$.pipe(take(1)).subscribe(result => {
      expect(result).toBe(id);
    });
  });

  it('should NOT emit null values for fittingId$', () => {
    const stateService: StateService = TestBed.get(StateService);
    stateService.isEUContent$ = of(false);
    const service: ContentDataService = TestBed.get(ContentDataService);

    const emits = [];
    service.fittingId$.subscribe(result => emits.push(result));

    // Act
    service.setItemEntryId(null);
    
    // Assert
    expect(emits.length).toEqual(0);
  });

  it('should emit a new value for tsiItemCodeSource when there is a UK/CH license', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const stateService: StateService = TestBed.get(StateService);

    stateService.isEUContent$ = of(true);
    const id = 'UK123';

    service.setItemEntryId(id);

    expect(service.tsiItemCode$).toBeDefined();
    service.tsiItemCode$.pipe(take(1)).subscribe(result => {
      expect(result).toBe(id);
    });
  });

  it('should NOT emit null values for tsiItemCode$', () => {
    const stateService: StateService = TestBed.get(StateService);
    stateService.isEUContent$ = of(true);
    const service: ContentDataService = TestBed.get(ContentDataService);    

    const emits = [];
    service.tsiItemCode$.subscribe(result => emits.push(result));

    // Act
    service.setItemEntryId(null);

    // Assert
    expect(emits.length).toEqual(0);
  });

  it('should getDataSourceItems() when using a UK/CH license', () => {
    const luckinsSearch = TestBed.get(LuckinsSearchService);
    const stateService: StateService = TestBed.get(StateService);
    const service: ContentDataService = TestBed.get(ContentDataService);

    stateService.isEUContent$ = of(true);

    const luckinsSearchSpy = spyOn(luckinsSearch, 'lookupItems').and.returnValue(of([<any>{ tsiItemCode: '1234' }]));

    const emits = [];
    service.getDataSourceItems([<any>{ tsiItemCode: '1234' }]).subscribe(value => {
      emits.push(value);
      expect(luckinsSearchSpy).toHaveBeenCalled();
    });

    expect(emits[0]).toEqual([<any>{ tsiItemCode: '1234' }]);
  });

  it('getDataSourceItems() should return EMPTY when using a US license ', () => {
    const luckinsService = TestBed.get(LuckinsSearchService);
    const service: ContentDataService = TestBed.get(ContentDataService);
    const stateService: StateService = TestBed.get(StateService);

    stateService.isEUContent$ = of(false);
    const luckinsServiceSpy = spyOn(luckinsService, 'lookupItems');

    const emits = [];
    service.getDataSourceItems([<any>{ fittingEntryID: '1234' }]).subscribe(item => {
      emits.push(item);
    });

    expect(emits.length).toBe(0);
    expect(luckinsServiceSpy).toHaveBeenCalledTimes(0);
  });

  it('should catchError when trying to getDataSourceItems() from LuckinsSearchService', () => {
    const luckinsService = TestBed.get(LuckinsSearchService);
    const logsFacade = TestBed.get(LogsFacade);
    const handleErrorSpy = spyOn(logsFacade, 'saveLog');

    const stateService: StateService = TestBed.get(StateService);
    stateService.isEUContent$ = of(true);

    const errorMessage = { message: 'Server error' };
    const luckinsServiceSpy = spyOn(luckinsService, 'lookupItems').and.returnValue(throwError(errorMessage));

    const service: ContentDataService = TestBed.get(ContentDataService);

    const errors = [];
    service.getDataSourceItems([<any>{ tsiItemCode: '1234' }]).subscribe({
      error: value => {
        errors.push(true);
      }
    });

    expect(errors).toEqual([true]);
    expect(luckinsServiceSpy).toHaveBeenCalled();
    expect(handleErrorSpy).toHaveBeenCalledWith(`get DataSourceItems failed: ${errorMessage.message}`, 'error');
  });

  it('should set value to isSearchingStatus$ when setIsSearchingStatus is called', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);

    service.setIsSearchingStatus(true);

    const emits = [];
    service.isSearchingStatus$.subscribe(message => {
      emits.push(message);
    });
    expect(emits[0]).toEqual(true);
  });

  it('should fetchDataPrice() when using a UK/CH license', () => {
    const luckinsSearch = TestBed.get(LuckinsSearchService);
    const stateService: StateService = TestBed.get(StateService);
    const service: ContentDataService = TestBed.get(ContentDataService);

    stateService.isEUContent$ = of(true);

    const luckinsSearchSpy = spyOn(luckinsSearch, 'getItemPrice').and.returnValue(
      of(<any>{
        tsiItemCode: '1234',
        price: '10.5',
        labor: '1.2',
        itemSize: '29mm'
      })
    );

    const emits = [];
    service.fetchDataPrice('1234').subscribe(value => {
      emits.push(value);
      expect(luckinsSearchSpy).toHaveBeenCalled();
    });

    expect(emits[0]).toEqual(<any>{
      tsiItemCode: '1234',
      price: '10.5',
      labor: '1.2',
      itemSize: '29mm'
    });
  });

  it('fetchDataPrice() should return EMPTY when using a US license ', () => {
    const luckinsService = TestBed.get(LuckinsSearchService);
    const service: ContentDataService = TestBed.get(ContentDataService);
    const stateService: StateService = TestBed.get(StateService);

    stateService.isEUContent$ = of(false);
    const luckinsServiceSpy = spyOn(luckinsService, 'getItemPrice');

    const emits = [];
    service.fetchDataPrice('1234').subscribe(item => {
      emits.push(item);
    });

    expect(emits.length).toBe(0);
    expect(luckinsServiceSpy).toHaveBeenCalledTimes(0);
  });

  it('should catchError when trying to fetchDataPrice() from LuckinsSearchService', () => {
    const luckinsService = TestBed.get(LuckinsSearchService);
    const logsFacade = TestBed.get(LogsFacade);
    const handleErrorSpy = spyOn(logsFacade, 'saveLog');

    const stateService: StateService = TestBed.get(StateService);
    stateService.isEUContent$ = of(true);

    const errorMessage = { message: 'Server error' };
    const luckinsServiceSpy = spyOn(luckinsService, 'getItemPrice').and.returnValue(throwError(errorMessage));

    const service: ContentDataService = TestBed.get(ContentDataService);

    const errors = [];
    service.fetchDataPrice('1234').subscribe({
      error: value => {
        errors.push(true);
      }
    });

    expect(errors).toEqual([true]);
    expect(luckinsServiceSpy).toHaveBeenCalled();
    expect(handleErrorSpy).toHaveBeenCalledWith(`get fetchDataPrice failed: ${errorMessage.message}`, 'error');
  });

  it('should set value to showNoItemDetails$ when showNoItemDetails is called', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const item = true;

    service.showNoItemDetails(item);

    const emits = [];
    service.showNoItemDetails$.subscribe(message => {
      emits.push(message);
    });
    expect(emits[0]).toEqual(item);
  });

  it('should set value to isPageResetOnSearch$ when resetPageOnSearch is called', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const status = true;

    service.resetPageOnSearch(status);

    const emits = [];
    service.isPageResetOnSearch$.subscribe(message => {
      emits.push(message);
    });
    expect(emits[0]).toEqual(status);
  });
});
