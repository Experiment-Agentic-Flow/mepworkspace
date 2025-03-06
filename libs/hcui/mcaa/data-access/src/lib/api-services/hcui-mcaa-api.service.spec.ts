import { McaaAuthDetails } from './../models/mcaa-auth-details.model';
import { TestBed } from "@angular/core/testing";
import { HcuiMcaaApiService } from "./hcui-mcaa-api.service";
import { MockStore, provideMockStore } from "@ngrx/store/testing";
import { mcaaQuery } from '../+state/mcaa.selectors';

describe('HcuiMcaaApiService', () => {
  let service: HcuiMcaaApiService;
  let storeMock: MockStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [HcuiMcaaApiService, provideMockStore({})],
    });

    storeMock = TestBed.inject(MockStore);
    service = TestBed.inject(HcuiMcaaApiService);
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should provide current mcaaAuthDetails', () => {
    const mcaaAuthDet = { mcaaTokenExpired: false } as McaaAuthDetails;
    storeMock.overrideSelector(mcaaQuery.getMcaaAuthDetails, mcaaAuthDet);

    expect(service.mcaaAuthDetails()).toEqual(mcaaAuthDet);
  });
});
