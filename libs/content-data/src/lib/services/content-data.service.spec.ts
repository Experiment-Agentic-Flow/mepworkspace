import { LuckinsDataFilter } from './../models/luckins-data-filter.model';
import { GridColumn } from './../models/grid-column.model';
import { TestBed, flush, fakeAsync } from '@angular/core/testing';
import { ContentDataService } from './content-data.service';
import { TicksheetService } from '@hcworkspace/persist';
import { LuckinsSearchService } from '@hcworkspace/luckinsmodule';
import { of, throwError } from 'rxjs';
import { FittingDataFilter } from '@hcworkspace/content-data';
import { LogsFacade } from '@hcworkspace/logger';
import { StateService } from '../application-services/state.service';
import { take } from 'rxjs/operators';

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
      isUkLicense$: of()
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
      getContentData() {
        return of();
      },
      getColumns() {
        return of();
      },
      getItemDetails() {
        return of();
      },
      getMore() {
        return of();
      },
      fetchDataPrice() {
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

  it('should getContentData() from TicksheetService when NOT using a UK license', () => {
    const ticksheetService = TestBed.get(TicksheetService);

    const stateService: StateService = TestBed.get(StateService);
    stateService.isUkLicense$ = of(false);

    const ticksheetServiceSpy = spyOn(ticksheetService, 'getContentData').and.returnValue(of(true));
    const emits = [];

    const service: ContentDataService = TestBed.get(ContentDataService);

    service.getContentData((<any>{}) as FittingDataFilter).subscribe(value => {
      emits.push(value);
      expect(ticksheetServiceSpy).toHaveBeenCalled();
    });

    expect(emits).toEqual([true]);
  });

  it('should getContentData() from LuckinsSearchService when using a UK license', () => {
    const luckinsSearch = TestBed.get(LuckinsSearchService);

    const stateService: StateService = TestBed.get(StateService);
    stateService.isUkLicense$ = of(true);
    const luckinsSearchSpy = spyOn(luckinsSearch, 'getContentData').and.returnValue(of(true));
    const emits = [];

    const service: ContentDataService = TestBed.get(ContentDataService);
    service.getContentData((<any>{}) as LuckinsDataFilter).subscribe(value => {
      emits.push(value);
      expect(luckinsSearchSpy).toHaveBeenCalled();
    });

    expect(emits).toEqual([true]);
  });

  it('should getGridColumns() from LuckinsSearchService when using a UK license', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const luckinsService = TestBed.get(LuckinsSearchService);

    const stateService: StateService = TestBed.get(StateService);
    stateService.isUkLicense$ = of(true);
    const luckinsSearchSpy = spyOn(luckinsService, 'getColumns').and.returnValue(
      of([{ caption: 'col1', dataField: 'field1' }, { caption: 'col2', dataField: 'field2' }])
    );

    let columns: GridColumn[] = [];

    service.getGridColumns().subscribe(c => (columns = c));

    expect(luckinsSearchSpy).toHaveBeenCalledTimes(1);
    expect(columns.length).toBe(2);
  });

  it('should getGridColumns() from TicksheetService when using a non-UK license', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const luckinsService = TestBed.get(LuckinsSearchService);
    const ticksheetService = TestBed.get(TicksheetService);

    const stateService: StateService = TestBed.get(StateService);
    stateService.isUkLicense$ = of(false);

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

  it('should getItemDetails() from LuckinsSearchService when using a UK license', () => {
    const luckinsService = TestBed.get(LuckinsSearchService);

    const stateService: StateService = TestBed.get(StateService);
    stateService.isUkLicense$ = of(true);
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

    stateService.isUkLicense$ = of(false);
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
    stateService.isUkLicense$ = of(true);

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
    stateService.isUkLicense$ = of(true);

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
    stateService.isUkLicense$ = of(true);

    const errorMessage = { message: 'Server error message' };
    const luckinsServiceSpy = spyOn(luckinsService, 'getContentData').and.returnValue(throwError(errorMessage));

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

    stateService.isUkLicense$ = of(false);
    const id = 'US123';

    service.setItemEntryId(id);

    expect(service.fittingId$).toBeDefined();
    service.fittingId$.pipe(take(1)).subscribe(result => {
      expect(result).toBe(id);
    });
  });

  it('should emit a new value for tsiItemCodeSource when there is a UK license', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const stateService: StateService = TestBed.get(StateService);

    stateService.isUkLicense$ = of(true);
    const id = 'UK123';

    service.setItemEntryId(id);

    expect(service.tsiItemCode$).toBeDefined();
    service.tsiItemCode$.pipe(take(1)).subscribe(result => {
      expect(result).toBe(id);
    });
  });

  it('should getDataSourceItems() when using a UK license', () => {
    const luckinsSearch = TestBed.get(LuckinsSearchService);
    const stateService: StateService = TestBed.get(StateService);
    const service: ContentDataService = TestBed.get(ContentDataService);

    stateService.isUkLicense$ = of(true);

    const luckinsSearchSpy = spyOn(luckinsSearch, 'getMore').and.returnValue(of([<any>{ tsiItemCode: '1234' }]));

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

    stateService.isUkLicense$ = of(false);
    const luckinsServiceSpy = spyOn(luckinsService, 'getMore');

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
    stateService.isUkLicense$ = of(true);

    const errorMessage = { message: 'Server error' };
    const luckinsServiceSpy = spyOn(luckinsService, 'getMore').and.returnValue(throwError(errorMessage));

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

  it('should fetchDataPrice() when using a UK license', () => {
    const luckinsSearch = TestBed.get(LuckinsSearchService);
    const stateService: StateService = TestBed.get(StateService);
    const service: ContentDataService = TestBed.get(ContentDataService);

    stateService.isUkLicense$ = of(true);

    const luckinsSearchSpy = spyOn(luckinsSearch, 'fetchDataPrice').and.returnValue(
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

    stateService.isUkLicense$ = of(false);
    const luckinsServiceSpy = spyOn(luckinsService, 'fetchDataPrice');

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
    stateService.isUkLicense$ = of(true);

    const errorMessage = { message: 'Server error' };
    const luckinsServiceSpy = spyOn(luckinsService, 'fetchDataPrice').and.returnValue(throwError(errorMessage));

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

  it('should checkForPriceUpdate() when using a UK license', () => {
    const luckinsSearch = TestBed.get(LuckinsSearchService);
    const stateService: StateService = TestBed.get(StateService);
    const service: ContentDataService = TestBed.get(ContentDataService);

    stateService.isUkLicense$ = of(true);

    const priceUpdateResult = [
      <any>{
        tsiItemCode: '1234',
        price: 10.5,
        priceEffectiveDate: '1/10/2020'
      }
    ];
    const luckinsSearchSpy = spyOn(luckinsSearch, 'checkForPriceUpdate').and.returnValue(of(priceUpdateResult));

    const emits = [];
    service.checkForPriceUpdate([<any>{}]).subscribe(value => {
      emits.push(value);
      expect(luckinsSearchSpy).toHaveBeenCalled();
    });

    expect(emits[0]).toEqual(priceUpdateResult);
  });

  it('checkForPriceUpdate() should return EMPTY when using a US license ', () => {
    const luckinsService = TestBed.get(LuckinsSearchService);
    const service: ContentDataService = TestBed.get(ContentDataService);
    const stateService: StateService = TestBed.get(StateService);

    stateService.isUkLicense$ = of(false);
    const luckinsServiceSpy = spyOn(luckinsService, 'checkForPriceUpdate');

    const emits = [];
    service.checkForPriceUpdate(<any>{}).subscribe(item => {
      emits.push(item);
    });

    expect(emits.length).toBe(0);
    expect(luckinsServiceSpy).toHaveBeenCalledTimes(0);
  });

  it('should catchError when trying to checkForPriceUpdate() from LuckinsSearchService', () => {
    const luckinsService = TestBed.get(LuckinsSearchService);
    const logsFacade = TestBed.get(LogsFacade);
    const handleErrorSpy = spyOn(logsFacade, 'saveLog');

    const stateService: StateService = TestBed.get(StateService);
    stateService.isUkLicense$ = of(true);

    const errorMessage = { message: 'Server error' };
    const luckinsServiceSpy = spyOn(luckinsService, 'checkForPriceUpdate').and.returnValue(throwError(errorMessage));

    const service: ContentDataService = TestBed.get(ContentDataService);

    const errors = [];
    service.checkForPriceUpdate(<any>{}).subscribe({
      error: value => {
        errors.push(true);
      }
    });

    expect(errors).toEqual([true]);
    expect(luckinsServiceSpy).toHaveBeenCalled();
    expect(handleErrorSpy).toHaveBeenCalledWith(`get checkForPriceUpdate failed: ${errorMessage.message}`, 'error');
  });
});
