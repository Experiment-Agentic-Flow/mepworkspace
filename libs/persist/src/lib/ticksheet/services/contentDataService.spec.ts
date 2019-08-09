import { TestBed } from '@angular/core/testing';
import { ContentDataService } from './contentDataService';
import { TicksheetService } from './ticksheet.service';
import { LicenseFacade } from '../../+state/license/license.facade';
import { LuckinsSearchService } from './luckinsSearch.service';
import { of } from 'rxjs';
import { FittingDataFilter } from '@hcworkspace/persist';
import { LogsFacade } from '@hcworkspace/logger';

describe('ContentDataService', () => {
  let licenseFacadeStub: LicenseFacade;
  let ticksheetServiceStub: TicksheetService;
  let luckinsSearchServiceStub: LuckinsSearchService;
  let logsFacadeStub: LogsFacade;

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
      saveLog(){
        return of();
      }
    }

     licenseFacadeStub = <any>{
      get isUkLicenseFlag$() {
        return of();
      }
    };

     ticksheetServiceStub = <any>{
      getContentData(body: FittingDataFilter) {
        return of();
      }
    };

     luckinsSearchServiceStub = <any>{
      getContentData(body: FittingDataFilter) {
        return of();
      }
    };

    TestBed.configureTestingModule({
      providers: [
        ContentDataService,
        { provide: LogsFacade, useValue: logsFacadeStub},
        { provide: LuckinsSearchService, useValue: ticksheetServiceStub },
        { provide: TicksheetService, useValue: luckinsSearchServiceStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub }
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

    const licenseFacade = TestBed.get(LicenseFacade);
    const licenseFacadeSpy = spyOnProperty(licenseFacade, 'isUkLicenseFlag$').and.callFake(() => {
      return of(false);
    });

    const ticksheetServiceSpy = spyOn(ticksheetService, 'getContentData');

    service.getContentData(dataFilter).subscribe( () =>

    expect(ticksheetServiceSpy).toHaveBeenCalled());

    expect(licenseFacadeSpy).toHaveBeenCalled();
  });

  it('should getDataContent() from LuckinsSearchService when using a UK license', () => {
    const service: ContentDataService = TestBed.get(ContentDataService);
    const luckinsSearch = TestBed.get(LuckinsSearchService);

    const licenseFacade = TestBed.get(LicenseFacade);
    const licenseFacadeSpy = spyOnProperty(licenseFacade, 'isUkLicenseFlag$').and.callFake(() => {
      return of(true);
    });

    const luckinsSearchSpy = spyOn(luckinsSearch, 'getContentData');

    service.getContentData(dataFilter).subscribe( () =>

    expect(luckinsSearchSpy).toHaveBeenCalled());

    expect(licenseFacadeSpy).toHaveBeenCalled();
  });

});
