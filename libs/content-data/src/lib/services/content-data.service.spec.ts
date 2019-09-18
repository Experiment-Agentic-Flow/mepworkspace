import { GridColumn } from './../models/grid-column.model';
import { TestBed, inject } from '@angular/core/testing';
import { ContentDataService } from './content-data.service';
import { TicksheetService } from '@hcworkspace/persist';
import { LuckinsSearchService } from '@hcworkspace/luckinsmodule';
import { of } from 'rxjs';
import { FittingDataFilter } from '@hcworkspace/content-data';
import { LogsFacade } from '@hcworkspace/logger';
import { StateService } from '../application-services/state.service';

describe('ContentDataService', () => {
  let ticksheetServiceStub: TicksheetService;
  let luckinsSearchServiceStub: LuckinsSearchService;
  let logsFacadeStub: LogsFacade;
  let contentDataStateServiceStub: StateService;

  const dataFilter: FittingDataFilter = {
    searchWords: 'test',
    startRecordIndex: 0,
    productDisciplineID: 3,
    recordCount: 100,
    unitsOriginID: 8,
    manufacturerID: 888
  };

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

    service.getContentData(dataFilter).subscribe(value => {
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
    service.getContentData(dataFilter).subscribe(value => {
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

  it('getItemDetails() should not call LuckinsSearchService for get item details when using a US license', () => {
    const luckinsService = TestBed.get(LuckinsSearchService);
    const service: ContentDataService = TestBed.get(ContentDataService);
    const stateService: StateService = TestBed.get(StateService);

    stateService.isUkLicense$ = of(false);
    const luckinsServiceSpy = spyOn(luckinsService, 'getItemDetails');

    service.getItemDetails('1234');

    expect(luckinsServiceSpy).toHaveBeenCalledTimes(0);
  });

  it('should set value to onItemToSearch when searchItemProvided is called', inject(
    [ContentDataService],
    (service: ContentDataService) => {
      service.searchItemProvided('test');
      service.onItemToSearch.subscribe(message => {
        expect(message).toBe('test');
      });
    }
  ));

  it('should set value to jobItemStatus$ when setJobItemStatus is called', inject(
    [ContentDataService],
    (service: ContentDataService) => {
      service.setJobItemStatus(true);
      service.jobItemStatus$.subscribe(message => {
        expect(message).toBe(true);
      });
    }
  ));

  it('should set value to searchItemStatus$ when setSearchItemStatus is called', inject(
    [ContentDataService],
    (service: ContentDataService) => {
      service.setSearchItemStatus(true);
      service.searchItemStatus$.subscribe(message => {
        expect(message).toBe(true);
      });
    }
  ));

  it('should set value to fittingId$ when setFittingEntryId is called', inject(
    [ContentDataService],
    (service: ContentDataService) => {
      service.setFittingEntryId('test');
      service.fittingId$.subscribe(message => {
        expect(message).toBe('test');
      });
    }
  ));

  it('should set value to showItemDetails$ when showItemDetails is called', inject(
    [ContentDataService],
    (service: ContentDataService) => {
      service.showItemDetails(true);
      service.showItemDetails$.subscribe(message => {
        expect(message).toBe(true);
      });
    }
  ));

  it('should set value to showDetailsSpinner$ when showDetailsSpinner is called', inject(
    [ContentDataService],
    (service: ContentDataService) => {
      service.showDetailsSpinner(true);
      service.showDetailsSpinner$.subscribe(message => {
        expect(message).toBe(true);
      });
    }
  ));

  it('should set value to noDataDetailsText$ when setNoDataDetailsText is called', inject(
    [ContentDataService],
    (service: ContentDataService) => {
      service.setNoDataDetailsText('test');
      service.noDataDetailsText$.subscribe(message => {
        expect(message).toBe('test');
      });
    }
  ));

  it('should set value to showGridSpinner$ when showGridSpinner is called', inject(
    [ContentDataService],
    (service: ContentDataService) => {
      service.showGridSpinner(true);
      service.showGridSpinner$.subscribe(message => {
        expect(message).toBe(true);
      });
    }
  ));

  it('should set value to noDataGridText$ when setNoDataGridText is called', inject(
    [ContentDataService],
    (service: ContentDataService) => {
      service.setNoDataGridText('test');
      service.noDataGridText$.subscribe(message => {
        expect(message).toBe('test');
      });
    }
  ));
});
