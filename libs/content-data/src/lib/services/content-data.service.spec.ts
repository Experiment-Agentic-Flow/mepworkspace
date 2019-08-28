import { TestBed } from '@angular/core/testing';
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

      addBDItem() {
        return of();
      }
    };

    luckinsSearchServiceStub = <any>{
      getContentData() {
        return of();
      },

      addBDItem() {
        return of();
      }
    };

    TestBed.configureTestingModule({
      providers: [
        ContentDataService,
        { provide: LogsFacade, useValue: logsFacadeStub },
        { provide: LuckinsSearchService, useValue: ticksheetServiceStub },
        { provide: TicksheetService, useValue: luckinsSearchServiceStub },
        { provide: StateService, useValue: contentDataStateServiceStub }
      ]
    }).compileComponents();
  });

  it('should create', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    expect(service).toBeTruthy();
  });

  it('should getDataContent() from TicksheetService when NOT using a UK license', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const ticksheetService = TestBed.get(TicksheetService);

    const stateService: StateService = TestBed.get(StateService);
    stateService.isUkLicense$ = of(false);

    const ticksheetServiceSpy = spyOn(ticksheetService, 'getContentData');
    const emits = [];

    service.getContentData(dataFilter).subscribe(() => {
      emits.push(true);
      expect(ticksheetServiceSpy).toHaveBeenCalled();
    });

    expect(emits.length).toBe(1);
  });

  it('should getDataContent() from LuckinsSearchService when using a UK license', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const luckinsSearch = TestBed.get(LuckinsSearchService);

    const stateService: StateService = TestBed.get(StateService);
    stateService.isUkLicense$ = of(true);
    const luckinsSearchSpy = spyOn(luckinsSearch, 'getContentData');
    const emits = [];
    service.getContentData(dataFilter).subscribe(() => {
      emits.push(true);
      expect(luckinsSearchSpy).toHaveBeenCalled();
    });

    expect(emits.length).toBe(1);
  });

  it('should addBDItem() from TicksheetService when NOT using a UK license', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const ticksheetService = TestBed.get(TicksheetService);

    const stateService: StateService = TestBed.get(StateService);
    stateService.isUkLicense$ = of(false);
    const ticksheetServiceSpy = spyOn(ticksheetService, 'addBDItem').and.returnValue('Item');

    let itemResult: string;
    service.addBDItem('123', '1', '100').subscribe(result => (itemResult = result));

    expect(ticksheetServiceSpy).toHaveBeenCalled();
    expect(itemResult).toBeDefined();
  });

  it('should addBDItem() from LuckinsSearchService when  using a UK license', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const luckinsSearch = TestBed.get(LuckinsSearchService);

    const stateService: StateService = TestBed.get(StateService);
    stateService.isUkLicense$ = of(true);
    const luckinsSearchSpy = spyOn(luckinsSearch, 'addBDItem').and.returnValue('Item');

    let itemResult: string;
    service.addBDItem('123', '1', '100').subscribe(result => (itemResult = result));

    expect(luckinsSearchSpy).toHaveBeenCalled();
    expect(itemResult).toBeDefined();
  });
});
