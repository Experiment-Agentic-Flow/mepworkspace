import { GridColumn } from './../models/grid-column.model';
import { TestBed } from '@angular/core/testing';
import { ContentDataService } from './content-data.service';
import { of, throwError } from 'rxjs';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { StateService } from '../application-services/state.service';
import { take } from 'rxjs/operators';
import { LuckinsSearchService, LuckinsDataFilter } from '@hcworkspace/hcui/content-providers/luckins/data-access';
import { FittingDataFilter } from '../models/fitting-data-filter.model';
import {
  TopazSearchService,
  TopazFiqlQueryService,
} from '@hcworkspace/hcui/content-providers/topaz-component/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { TicksheetService } from './ticksheet.service';

describe('ContentDataService', () => {
  let ticksheetServiceStub: TicksheetService;
  let luckinsSearchServiceStub: LuckinsSearchService;
  let topazSearchServiceStub: TopazSearchService;
  let logsFacadeStub: LogsFacade;
  let contentDataStateServiceStub: StateService;
  let topazFiqlQueryServiceStub: TopazFiqlQueryService;
  let estimatesFacadeStub: EstimatesFacade;

  beforeEach(() => {
    logsFacadeStub = <any>{
      saveLog() {
        return of();
      },
    };

    contentDataStateServiceStub = <any>{
      isUkLicense$: of(),
      isEUContent$: of(),
    };

    ticksheetServiceStub = <any>{
      getContentData() {
        return of();
      },
      addBDItem() {},
      getColumns() {
        return of();
      },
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
      },
    };

    topazSearchServiceStub = <any>{
      search() {
        return of();
      },
      getItemDetails() {
        return of();
      },
      getAllManufacturersForElectricalContent() {
        return of();
      },
      getManufacturerDetails() {
        return of();
      },
    };

    topazFiqlQueryServiceStub = <any>{
      getTopazSearchString() {
        return '';
      },
    };

    estimatesFacadeStub = <any>{
      selectedEstimate$: of(),
    };

    TestBed.configureTestingModule({
      providers: [
        ContentDataService,
        { provide: LogsFacade, useValue: logsFacadeStub },
        { provide: TicksheetService, useValue: ticksheetServiceStub },
        { provide: LuckinsSearchService, useValue: luckinsSearchServiceStub },
        { provide: StateService, useValue: contentDataStateServiceStub },
        { provide: TopazSearchService, useValue: topazSearchServiceStub },
        { provide: TopazFiqlQueryService, useValue: topazFiqlQueryServiceStub },
        { provide: EstimatesFacade, useValue: estimatesFacadeStub },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const service: ContentDataService = TestBed.inject(ContentDataService);
    expect(service).toBeTruthy();
  });

  describe('getContentData()', () => {
    it('should getContentData() from LuckinsSearchService when using a UK/CH license', () => {
      const luckinsSearch = TestBed.inject(LuckinsSearchService);

      const stateService: StateService = TestBed.inject(StateService);
      stateService.isEUContent$ = of(true);
      const luckinsSearchSpy = spyOn(luckinsSearch, 'search').and.returnValue(of<any>(true));
      const emits = [];

      const service: ContentDataService = TestBed.inject(ContentDataService);
      service.getContentData((<any>{}) as LuckinsDataFilter).subscribe((value) => {
        emits.push(value);
        expect(luckinsSearchSpy).toHaveBeenCalled();
      });

      expect(emits).toEqual([true]);
    });

    it('should get Content Data from TicksheetService when NOT using a UK/CH license and industry is mechanical', () => {
      const ticksheetService = TestBed.inject(TicksheetService);

      const stateService: StateService = TestBed.inject(StateService);
      stateService.isEUContent$ = of(false);

      const ticksheetServiceSpy = spyOn(ticksheetService, 'getContentData').and.returnValue(of<any>(true));
      const emits = [];

      const service: ContentDataService = TestBed.inject(ContentDataService);

      service
        .getContentData((<any>{
          industry: 'Mechanical',
        }) as FittingDataFilter)
        .subscribe((value) => {
          emits.push(value);
          expect(ticksheetServiceSpy).toHaveBeenCalled();
        });

      expect(emits).toEqual([true]);
    });

    it('should get Content Data from TopazSearchService when NOT using a UK/CH license and industry is Electrical and search team is not blank', () => {
      const ticksheetService = TestBed.inject(TicksheetService);
      const topazSearch = TestBed.inject(TopazSearchService);

      const stateService: StateService = TestBed.inject(StateService);
      stateService.isEUContent$ = of(false);

      const topazSearchSpy = spyOn(topazSearch, 'search').and.returnValue(of<any>(true));

      const emits = [];

      const service: ContentDataService = TestBed.inject(ContentDataService);

      service
        .getContentData((<any>{
          industry: 'Electrical',
          searchWords: 'Test topaz',
        }) as FittingDataFilter)
        .subscribe((value) => {
          emits.push(value);
          expect(topazSearchSpy).toHaveBeenCalled();
        });

      expect(emits).toEqual([true]);
    });

    it('should return an empty array and not call a search service when NOT using a UK/CH license and industry is Electrical and search team is blank', () => {
      const ticksheetService = TestBed.inject(TicksheetService);
      const topazSearch = TestBed.inject(TopazSearchService);
      const luckinsSearch = TestBed.inject(LuckinsSearchService);
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isEUContent$ = of(false);

      const topazSearchSpy = spyOn(topazSearch, 'search').and.returnValue(of<any>(true));
      const luckinsSearchSpy = spyOn(luckinsSearch, 'search').and.returnValue(of<any>(true));
      const ticksheetServiceSpy = spyOn(ticksheetService, 'getContentData').and.returnValue(of<any>(true));
      const emits = [];

      const service: ContentDataService = TestBed.inject(ContentDataService);

      service
        .getContentData((<any>{
          industry: 'Electrical',
          searchWords: '',
        }) as FittingDataFilter)
        .subscribe((value) => {
          emits.push(value);
          expect(topazSearchSpy).not.toHaveBeenCalled();
          expect(luckinsSearchSpy).not.toHaveBeenCalled();
          expect(ticksheetServiceSpy).not.toHaveBeenCalled();
        });

      expect(emits).toEqual([[]]);
    });

    it('should return an empty array and not call a search service when NOT using a UK/CH license and industry is Electrical and search team is white space', () => {
      const ticksheetService = TestBed.inject(TicksheetService);
      const topazSearch = TestBed.inject(TopazSearchService);
      const luckinsSearch = TestBed.inject(LuckinsSearchService);
      const stateService: StateService = TestBed.inject(StateService);
      stateService.isEUContent$ = of(false);

      const topazSearchSpy = spyOn(topazSearch, 'search').and.returnValue(of<any>(true));
      const luckinsSearchSpy = spyOn(luckinsSearch, 'search').and.returnValue(of<any>(true));
      const ticksheetServiceSpy = spyOn(ticksheetService, 'getContentData').and.returnValue(of<any>(true));
      const emits = [];

      const service: ContentDataService = TestBed.inject(ContentDataService);

      service
        .getContentData((<any>{
          industry: 'Electrical',
          searchWords: '                ',
        }) as FittingDataFilter)
        .subscribe((value) => {
          emits.push(value);
          expect(topazSearchSpy).not.toHaveBeenCalled();
          expect(luckinsSearchSpy).not.toHaveBeenCalled();
          expect(ticksheetServiceSpy).not.toHaveBeenCalled();
        });

      expect(emits).toEqual([[]]);
    });
  });

  it('should getGridColumns() from LuckinsSearchService when using a UK/CH license', () => {
    const service: ContentDataService = TestBed.inject(ContentDataService);
    const luckinsService = TestBed.inject(LuckinsSearchService);

    const stateService: StateService = TestBed.inject(StateService);
    stateService.isEUContent$ = of(true);
    const luckinsSearchSpy = spyOn(luckinsService, 'getColumns').and.returnValue(
      of([
        { caption: 'col1', dataField: 'field1' },
        { caption: 'col2', dataField: 'field2' },
      ])
    );

    let columns: GridColumn[] = [];

    service.getGridColumns().subscribe((c) => (columns = c));

    expect(luckinsSearchSpy).toHaveBeenCalledTimes(1);
    expect(columns.length).toBe(2);
  });

  it('should getGridColumns() from TicksheetService when using a non-UK/CH license', () => {
    const service: ContentDataService = TestBed.inject(ContentDataService);
    const luckinsService = TestBed.inject(LuckinsSearchService);
    const ticksheetService = TestBed.inject(TicksheetService);

    const stateService: StateService = TestBed.inject(StateService);
    stateService.isEUContent$ = of(false);

    const luckinsSearchSpy = spyOn(luckinsService, 'getColumns');
    const ticksheetServiceSpy = spyOn(ticksheetService, 'getColumns').and.returnValue(
      of([{ caption: 'MyColumn', dataField: 'MyFieldData' }])
    );

    let columns: GridColumn[] = [];

    service.getGridColumns().subscribe((c) => (columns = c));

    expect(luckinsSearchSpy).toHaveBeenCalledTimes(0);
    expect(ticksheetServiceSpy).toHaveBeenCalledTimes(1);
    expect(columns.length).toBe(1);
  });

  describe('getItemDetails()', () => {
    it('should getItemDetails from LuckinsSearchService when using a UK/CH license', () => {
      const luckinsService = TestBed.inject(LuckinsSearchService);
      const stateService: StateService = TestBed.inject(StateService);
      const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);

      stateService.isEUContent$ = of(true);
      estimatesFacade.selectedEstimate$ = of<any>({ industry: 'Electrical' });
      const luckinsServiceSpy = spyOn(luckinsService, 'getItemDetails').and.returnValue(of<any>(true));

      const service: ContentDataService = TestBed.inject(ContentDataService);
      const emits = [];

      service.getItemDetails('1234').subscribe((value) => {
        emits.push(value);
        expect(luckinsServiceSpy).toHaveBeenCalled();
      });

      expect(emits.length).toBe(1);
      expect(emits).toEqual([true]);
    });

    it('should return EMPTY when using a US license and Mechanical Industry', () => {
      const luckinsService = TestBed.inject(LuckinsSearchService);
      const service: ContentDataService = TestBed.inject(ContentDataService);
      const stateService: StateService = TestBed.inject(StateService);
      const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);

      stateService.isEUContent$ = of(false);
      const luckinsServiceSpy = spyOn(luckinsService, 'getItemDetails');
      estimatesFacade.selectedEstimate$ = of<any>({ industry: 'Mechanical ' });

      const emits = [];
      service.getItemDetails('1234').subscribe((item) => {
        emits.push(item);
      });

      expect(emits.length).toBe(0);
      expect(luckinsServiceSpy).toHaveBeenCalledTimes(0);
    });

    it('should return a Topaz item when using a US license and Electrical Industry', () => {
      const topazService = TestBed.inject(TopazSearchService);
      const stateService: StateService = TestBed.inject(StateService);
      const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);

      stateService.isEUContent$ = of(false);
      estimatesFacade.selectedEstimate$ = of<any>({ industry: 'Electrical' });
      const topazServiceSpy = spyOn(topazService, 'getItemDetails').and.returnValue(of<any>('987654'));

      const service: ContentDataService = TestBed.inject(ContentDataService);
      const emits = [];

      service.getItemDetails('1234').subscribe((value) => {
        emits.push(value);
        expect(topazServiceSpy).toHaveBeenCalled();
      });

      expect(emits.length).toBe(1);
      expect(emits).toEqual(['987654']);
    });

    it('should catchError when trying to getItemDetails() from LuckinsSearchService', () => {
      const luckinsService = TestBed.inject(LuckinsSearchService);
      const logsFacade = TestBed.inject(LogsFacade);
      const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
      const handleErrorSpy = spyOn(logsFacade, 'saveLog');

      const stateService: StateService = TestBed.inject(StateService);
      stateService.isEUContent$ = of(true);
      estimatesFacade.selectedEstimate$ = of<any>({ industry: 'Electrical' });

      const errorMessage = { message: 'Server error' };
      const luckinsServiceSpy = spyOn(luckinsService, 'getItemDetails').and.returnValue(throwError(errorMessage));

      const service: ContentDataService = TestBed.inject(ContentDataService);

      const errors = [];
      service.getItemDetails('1234').subscribe({
        error: (value) => {
          errors.push(true);
        },
      });

      expect(errors).toEqual([true]);
      expect(luckinsServiceSpy).toHaveBeenCalled();
      expect(handleErrorSpy).toHaveBeenCalledWith(`get Item Details failed: ${errorMessage.message}`, 'error');
    });
  });

  it('should catchError when trying to getGridColumns() from LuckinsSearchService', () => {
    const luckinsService = TestBed.inject(LuckinsSearchService);
    const logsFacade = TestBed.inject(LogsFacade);
    const handleErrorSpy = spyOn(logsFacade, 'saveLog');

    const stateService: StateService = TestBed.inject(StateService);
    stateService.isEUContent$ = of(true);

    const errorMessage = { message: 'Error when trying to get the columns' };
    const luckinsServiceSpy = spyOn(luckinsService, 'getColumns').and.returnValue(throwError(errorMessage));

    const service: ContentDataService = TestBed.inject(ContentDataService);

    const errors = [];
    service.getGridColumns().subscribe({
      error: (value) => {
        errors.push(true);
      },
    });

    expect(errors).toEqual([true]);
    expect(handleErrorSpy).toHaveBeenCalledWith(`get GridColumns failed: ${errorMessage.message}`, 'error');
    expect(luckinsServiceSpy).toHaveBeenCalled();
  });

  it('should catchError when trying to getContentData() from LuckinsSearchService', () => {
    const luckinsService = TestBed.inject(LuckinsSearchService);
    const logsFacade = TestBed.inject(LogsFacade);
    const handleErrorSpy = spyOn(logsFacade, 'saveLog');

    const stateService: StateService = TestBed.inject(StateService);
    stateService.isEUContent$ = of(true);

    const errorMessage = { message: 'Server error message' };
    const luckinsServiceSpy = spyOn(luckinsService, 'search').and.returnValue(throwError(errorMessage));

    const service: ContentDataService = TestBed.inject(ContentDataService);

    const errors = [];
    service.getContentData(<any>{}).subscribe({
      error: (value) => {
        errors.push(true);
      },
    });
    expect(errors).toEqual([true]);
    expect(handleErrorSpy).toHaveBeenCalledWith(`get ContentData failed: ${errorMessage.message}`, 'error');
    expect(luckinsServiceSpy).toHaveBeenCalled();
  });

  it('should set value to onItemToSearch when searchItemProvided is called', () => {
    const service: ContentDataService = TestBed.inject(ContentDataService);
    const ITEM = 'testValue';

    service.searchItemProvided(ITEM);

    const emits = [];
    service.onItemToSearch$.subscribe((message) => {
      emits.push(message);
    });
    expect(emits[0]).toEqual(ITEM);
  });

  it('should set value to jobItemStatus$ when setJobItemStatus is called', () => {
    const service: ContentDataService = TestBed.inject(ContentDataService);
    const ITEM = true;

    service.setJobItemStatus(ITEM);

    const emits = [];
    service.jobItemStatus$.subscribe((message) => {
      emits.push(message);
    });
    expect(emits[0]).toEqual(ITEM);
  });

  it('should set value to error$ when setError is called', () => {
    const service: ContentDataService = TestBed.inject(ContentDataService);
    const error = 'Error';

    service.setError(error);

    const emits = [];
    service.error$.subscribe((message) => {
      emits.push(message);
    });
    expect(emits[0]).toEqual(error);
  });

  it('should set value to fittingId$ when setFittingEntryId is called', () => {
    const service: ContentDataService = TestBed.inject(ContentDataService);
    const id = 'id';

    service.setFittingEntryId(id);

    expect(service.fittingId$).toBeDefined();
    service.fittingId$.pipe(take(1)).subscribe((result) => {
      expect(result).toBe(id);
    });
  });

  it('should set value to searchItemStatus$ when setSearchItemStatus is called', () => {
    const service: ContentDataService = TestBed.inject(ContentDataService);
    const ITEM = true;

    service.setSearchItemStatus(ITEM);

    const emits = [];
    service.searchItemStatus$.subscribe((message) => {
      emits.push(message);
    });
    expect(emits[0]).toEqual(ITEM);
  });

  it('should set value to showItemDetails$ when showItemDetails is called', () => {
    const service: ContentDataService = TestBed.inject(ContentDataService);
    const status = true;

    service.showItemDetails(status);

    const emits = [];
    service.showItemDetails$.subscribe((message) => {
      emits.push(message);
    });
    expect(emits[0]).toEqual(status);
  });

  it('should set value to showDetailsSpinner$ when showDetailsSpinner is called', () => {
    const service: ContentDataService = TestBed.inject(ContentDataService);
    const ITEM = true;

    service.showDetailsSpinner(ITEM);

    const emits = [];
    service.showDetailsSpinner$.subscribe((message) => {
      emits.push(message);
    });
    expect(emits[0]).toEqual(ITEM);
  });

  it('should set value to showGridSpinner$ when showGridSpinner is called', () => {
    const service: ContentDataService = TestBed.inject(ContentDataService);
    const ITEM = true;

    service.showGridSpinner(ITEM);

    const emits = [];
    service.showGridSpinner$.subscribe((message) => {
      emits.push(message);
    });
    expect(emits[0]).toEqual(ITEM);
  });

  it('should set value to noDataGridText$ when setNoDataGridText is called', () => {
    const service: ContentDataService = TestBed.inject(ContentDataService);
    const ITEM = 'testValue';

    service.setNoDataGridText(ITEM);

    const emits = [];
    service.noDataGridText$.subscribe((message) => {
      emits.push(message);
    });
    expect(emits[0]).toEqual(ITEM);
  });

  it('should emit a new value for fittingIdSource when there is a US license', () => {
    const service: ContentDataService = TestBed.inject(ContentDataService);
    const stateService: StateService = TestBed.inject(StateService);

    stateService.isEUContent$ = of(false);
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(<any>{
      industry: 'Mechanical',
    });
    const id = 'US123';

    service.setItemEntryId(id);

    expect(service.fittingId$).toBeDefined();
    service.fittingId$.pipe(take(1)).subscribe((result) => {
      expect(result).toBe(id);
    });
  });

  it('should NOT emit null values for fittingId$ if not EU and industry is mechanical', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isEUContent$ = of(false);
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(<any>{
      industry: 'Mechanical',
    });
    const service: ContentDataService = TestBed.inject(ContentDataService);

    const emits = [];
    service.fittingId$.subscribe((result) => emits.push(result));

    // Act
    service.setItemEntryId(null);

    // Assert
    expect(emits.length).toEqual(0);
  });

  it('should emit a new value for tsiItemCodeSource when there is a UK/CH license', () => {
    const service: ContentDataService = TestBed.inject(ContentDataService);
    const stateService: StateService = TestBed.inject(StateService);

    stateService.isEUContent$ = of(true);
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(<any>{
      industry: 'Electrical',
    });
    const id = 'UK123';

    service.setItemEntryId(id);

    expect(service.tsiItemCode$).toBeDefined();
    service.tsiItemCode$.pipe(take(1)).subscribe((result) => {
      expect(result).toBe(id);
    });
  });

  it('should NOT emit null values for tsiItemCode$', () => {
    const stateService: StateService = TestBed.inject(StateService);
    stateService.isEUContent$ = of(true);
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(<any>{
      industry: 'Electrical',
    });
    const service: ContentDataService = TestBed.inject(ContentDataService);

    const emits = [];
    service.tsiItemCode$.subscribe((result) => emits.push(result));

    // Act
    service.setItemEntryId(null);

    // Assert
    expect(emits.length).toEqual(0);
  });

  it('should getDataSourceItems() when using a UK/CH license', () => {
    const luckinsSearch = TestBed.inject(LuckinsSearchService);
    const stateService: StateService = TestBed.inject(StateService);
    const service: ContentDataService = TestBed.inject(ContentDataService);

    stateService.isEUContent$ = of(true);

    const luckinsSearchSpy = spyOn(luckinsSearch, 'lookupItems').and.returnValue(of([<any>{ tsiItemCode: '1234' }]));

    const emits = [];
    service.getDataSourceItems([<any>{ tsiItemCode: '1234' }]).subscribe((value) => {
      emits.push(value);
      expect(luckinsSearchSpy).toHaveBeenCalled();
    });

    expect(emits[0]).toEqual([<any>{ tsiItemCode: '1234' }]);
  });

  it('getDataSourceItems() should return EMPTY when using a US license ', () => {
    const luckinsService = TestBed.inject(LuckinsSearchService);
    const service: ContentDataService = TestBed.inject(ContentDataService);
    const stateService: StateService = TestBed.inject(StateService);

    stateService.isEUContent$ = of(false);
    const luckinsServiceSpy = spyOn(luckinsService, 'lookupItems');

    const emits = [];
    service.getDataSourceItems([<any>{ fittingEntryID: '1234' }]).subscribe((item) => {
      emits.push(item);
    });

    expect(emits.length).toBe(0);
    expect(luckinsServiceSpy).toHaveBeenCalledTimes(0);
  });

  it('should catchError when trying to getDataSourceItems() from LuckinsSearchService', () => {
    const luckinsService = TestBed.inject(LuckinsSearchService);
    const logsFacade = TestBed.inject(LogsFacade);
    const handleErrorSpy = spyOn(logsFacade, 'saveLog');

    const stateService: StateService = TestBed.inject(StateService);
    stateService.isEUContent$ = of(true);

    const errorMessage = { message: 'Server error' };
    const luckinsServiceSpy = spyOn(luckinsService, 'lookupItems').and.returnValue(throwError(errorMessage));

    const service: ContentDataService = TestBed.inject(ContentDataService);

    const errors = [];
    service.getDataSourceItems([<any>{ tsiItemCode: '1234' }]).subscribe({
      error: (value) => {
        errors.push(true);
      },
    });

    expect(errors).toEqual([true]);
    expect(luckinsServiceSpy).toHaveBeenCalled();
    expect(handleErrorSpy).toHaveBeenCalledWith(`get DataSourceItems failed: ${errorMessage.message}`, 'error');
  });

  it('should set value to isSearchingStatus$ when setIsSearchingStatus is called', () => {
    const service: ContentDataService = TestBed.inject(ContentDataService);

    service.setIsSearchingStatus(true);

    const emits = [];
    service.isSearchingStatus$.subscribe((message) => {
      emits.push(message);
    });
    expect(emits[0]).toEqual(true);
  });

  it('should fetchDataPrice() when using a UK/CH license', () => {
    const luckinsSearch = TestBed.inject(LuckinsSearchService);
    const stateService: StateService = TestBed.inject(StateService);
    const service: ContentDataService = TestBed.inject(ContentDataService);

    stateService.isEUContent$ = of(true);

    const luckinsSearchSpy = spyOn(luckinsSearch, 'getItemPrice').and.returnValue(
      of(<any>{
        tsiItemCode: '1234',
        price: '10.5',
        labor: '1.2',
        itemSize: '29mm',
      })
    );

    const emits = [];
    service.fetchDataPrice('1234').subscribe((value) => {
      emits.push(value);
      expect(luckinsSearchSpy).toHaveBeenCalled();
    });

    expect(emits[0]).toEqual(<any>{
      tsiItemCode: '1234',
      price: '10.5',
      labor: '1.2',
      itemSize: '29mm',
    });
  });

  it('fetchDataPrice() should return EMPTY when using a US license ', () => {
    const luckinsService = TestBed.inject(LuckinsSearchService);
    const service: ContentDataService = TestBed.inject(ContentDataService);
    const stateService: StateService = TestBed.inject(StateService);

    stateService.isEUContent$ = of(false);
    const luckinsServiceSpy = spyOn(luckinsService, 'getItemPrice');

    const emits = [];
    service.fetchDataPrice('1234').subscribe((item) => {
      emits.push(item);
    });

    expect(emits.length).toBe(0);
    expect(luckinsServiceSpy).toHaveBeenCalledTimes(0);
  });

  it('should catchError when trying to fetchDataPrice() from LuckinsSearchService', () => {
    const luckinsService = TestBed.inject(LuckinsSearchService);
    const logsFacade = TestBed.inject(LogsFacade);
    const handleErrorSpy = spyOn(logsFacade, 'saveLog');

    const stateService: StateService = TestBed.inject(StateService);
    stateService.isEUContent$ = of(true);

    const errorMessage = { message: 'Server error' };
    const luckinsServiceSpy = spyOn(luckinsService, 'getItemPrice').and.returnValue(throwError(errorMessage));

    const service: ContentDataService = TestBed.inject(ContentDataService);

    const errors = [];
    service.fetchDataPrice('1234').subscribe({
      error: (value) => {
        errors.push(true);
      },
    });

    expect(errors).toEqual([true]);
    expect(luckinsServiceSpy).toHaveBeenCalled();
    expect(handleErrorSpy).toHaveBeenCalledWith(`get fetchDataPrice failed: ${errorMessage.message}`, 'error');
  });

  it('should set value to showNoItemDetails$ when showNoItemDetails is called', () => {
    const service: ContentDataService = TestBed.inject(ContentDataService);
    const item = true;

    service.showNoItemDetails(item);

    const emits = [];
    service.showNoItemDetails$.subscribe((message) => {
      emits.push(message);
    });
    expect(emits[0]).toEqual(item);
  });

  it('should set value to isPageResetOnSearch$ when resetPageOnSearch is called', () => {
    const service: ContentDataService = TestBed.inject(ContentDataService);
    const status = true;

    service.resetPageOnSearch(status);

    const emits = [];
    service.isPageResetOnSearch$.subscribe((message) => {
      emits.push(message);
    });
    expect(emits[0]).toEqual(status);
  });
});
