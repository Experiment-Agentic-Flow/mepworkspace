import { TestBed } from '@angular/core/testing';
import { ContentDataServiceBase } from './contentDataServiceBase';
import { TicksheetService } from '../ticksheet.service';
import { LicenseFacade } from '../../../+state/license/license.facade';
import { LuckinsSearchService } from '../luckinsSearch.service';
import { of } from 'rxjs';
import { FittingDataFilter } from '@hcworkspace/persist';
import { Store } from '@ngrx/store';

describe('ContentDataServiceBase', () => {
  let licenseFacadeStub: LicenseFacade;
  let ticksheetServiceStub: TicksheetService;
  let luckinsSearchServiceStub: LuckinsSearchService;

  const dataFilter: FittingDataFilter = {
    searchWords: 'test',
    startRecordIndex: 0,
    productDisciplineID: 3,
    recordCount: 100,
    unitsOriginID: 8,
    manufacturerID: 888
  };

  beforeEach(() => {

     licenseFacadeStub = <any>{
      get isUkLicenseFlag$() {
        return of(true);
      }
    };

    const storeStub = {
      select() {},
      pipe() {},
      dispatch() {}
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
        ContentDataServiceBase,
        { provide: LuckinsSearchService, useValue: ticksheetServiceStub },
        { provide: TicksheetService, useValue: luckinsSearchServiceStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: Store, useFactory: () => storeStub }
      ]
    }).compileComponents();
  });

  it('should create', () => {
    const service: ContentDataServiceBase = TestBed.get(ContentDataServiceBase);
    expect(service).toBeTruthy();
  });

  it('should getDataContent() from ContentServiceBase', () => {
    const service: ContentDataServiceBase = TestBed.get(ContentDataServiceBase);
    spyOn(service, 'getContentData');

    service.getContentData(dataFilter);
    expect(service.getContentData).toHaveBeenCalled();

  });

  it('should getDataContent() from TicksheetService', () => {
    const service: ContentDataServiceBase = TestBed.get(ContentDataServiceBase);

    const licenseFacade = TestBed.get(LicenseFacade);
    const licenseFacadeSpy = spyOnProperty(licenseFacade, 'isUkLicenseFlag$').and.callFake(() => {
      return of(false);
    });

    const ticksheetService = TestBed.get(TicksheetService);
    const ticksheetServiceSpy = spyOn(ticksheetService, 'getContentData');

    service.getContentData(dataFilter);

    expect(ticksheetServiceSpy).toHaveBeenCalled();

    expect(licenseFacadeSpy).toHaveBeenCalled();
  });

  it('should getDataContent() from LuckinsSearchService', () => {
    const service: ContentDataServiceBase = TestBed.get(ContentDataServiceBase);


    const licenseFacade = TestBed.get(LicenseFacade);
    const licenseFacadeSpy = spyOnProperty(licenseFacade, 'isUkLicenseFlag$').and.callFake(() => {
      return of(true);
    });

    const luckinsSearchService = TestBed.get(LuckinsSearchService);
    const luckinsSearchServiceSpy = spyOn(luckinsSearchService, 'getContentData');

    service.getContentData(dataFilter);

    expect(luckinsSearchServiceSpy).toHaveBeenCalled();

    expect(licenseFacadeSpy).toHaveBeenCalled();
  });
});
