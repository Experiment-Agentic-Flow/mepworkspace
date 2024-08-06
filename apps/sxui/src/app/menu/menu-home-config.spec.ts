import { inject, TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { MenuDefinition } from './menu-definition';
import { MenuHomeConfig } from './menu-home-config';
import { StateService } from '@hcworkspace/sxui/manage-contractors/feature';
import { SearchStateService } from '@hcworkspace/sxui/search/feature';
import { EMPTY, of } from 'rxjs';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('MenuHomeConfig', () => {
  const menuDefinitionStub = {
    projects() {
      return <any>{ id: 'menuProjects' };
    },
    myQuotesAndOrders() {
      return <any>{ id: 'menuMyQuotesAndOrders' };
    },
    myBoms() {
      return <any>{ id: 'menuMyBoms' };
    },
    search() {
      return <any>{ id: "menuSearch" };
    },
    myDistributors() {
      return <any>{ id: 'menuMyDistributors' };
    },
    contractorManagement() {
      return <any>{ id: 'menuContractorManagement' };
    },
    jobAnalysis() {
      return <any>{ id: 'menujobAnalysis' };
    },
    quotesAndOrders() {
      return <any>{ id: 'menuQuotesAndOrders' };
    },
    priceFileProcessing() {
      return <any>{ id: 'menuPriceFileProcessing' };
    },
    settings() {
      return <any>{ id: 'menuSettings' };
    },
  };

  const StateServiceStub: any = <any>{
    isDistributorPortalEnabled$: of(true),
  };

   const SearchStateServiceStub: any = <any>{
    isSearchItemEnabled$: of(true),
  };

  const featureFlagsApiStub: FeatureFlagsApi = <any>{
    get featureFlagData$() {
      return EMPTY;
    },
  };

  const mockMenuObj = {
    id: 'menuContractorManagement',
    text: '',
    link: '',
    icon: '',
    items: [],
  };
  const searchMockData = {
    id: 'menuSearch',
    text: '',
    link: '',
    icon: '',
    items: [],
  };
  const jobAnalysisMockData = {
    id: 'menujobAnalysis',
    text: '',
    link: '',
    icon: '',
    items: [],
  };
  const quotesAndOrdersMockData = {
    id: 'menuQuotesAndOrders',
    text: '',
    link: '',
    icon: '',
    items: [],
  }
  const priceFileProcessingMockData = {
    id: 'menuPriceFileProcessing',
    text: '',
    link: '',
    icon: '',
    items: [],
  }


  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MenuHomeConfig,
        { provide: StateService, useFactory: () => StateServiceStub },
        { provide: SearchStateService, useFactory: () => SearchStateServiceStub },
        { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
        { provide: MenuDefinition, useFactory: () => MockService(MenuDefinition, menuDefinitionStub) },
      ],
    });
  });

  it('should create', inject([MenuHomeConfig], (service: MenuHomeConfig) => {
    expect(service).toBeTruthy();
  }));

  it('should get the home menu with Projects', () => {
    const subject = TestBed.inject(MenuHomeConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(7);
    expect(emissions[0].menuTop[0].id).toEqual('menuProjects');
  });

  it('should get the home menu with MyOrders', () => {
    const subject = TestBed.inject(MenuHomeConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(7);
    expect(emissions[0].menuTop[1].id).toEqual('menuMyQuotesAndOrders');
  });

  it('should get the home menu with MyBoms', () => {
    let featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    spyOnProperty(featureFlagsApi, 'featureFlagData$').and.returnValue(
      of(<any>{ SX_MyBomsGrid: true })
    );
    const subject = TestBed.inject(MenuHomeConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(8);
    expect(emissions[0].menuTop[2].id).toEqual('menuMyBoms');
  });

  it('should get the home menu with MyDistributors', () => {
    const subject = TestBed.inject(MenuHomeConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuBottom.length).toEqual(2);
    expect(emissions[0].menuBottom[0].id).toEqual('menuMyDistributors');
  });

  it('should get the home menu with Contractor Management', () => {
    const subject = TestBed.inject(MenuHomeConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(7);
    expect(emissions[0].menuTop[3].id).toEqual('menuContractorManagement');
  });

it('should allow to push in array ', () => {
    const mockData = [];

    const subject = TestBed.inject(MenuHomeConfig);
    subject.menuTopItems = mockData;
    const results = subject.menuDuplicateChecker(searchMockData);
    expect(results).toBeTruthy();
  });

  it('should not allow to push in array', () => {
    const mockData = [searchMockData];

    const subject = TestBed.inject(MenuHomeConfig);
    subject.menuTopItems = mockData;
    const results = subject.menuDuplicateChecker(searchMockData);
    expect(results).toBeFalsy();
  });

  it('should allow to push in array ', () => {
    const mockData = [];

    const subject = TestBed.inject(MenuHomeConfig);
    subject.menuTopItems = mockData;
    const results = subject.menuDuplicateChecker(mockMenuObj);
    expect(results).toBeTruthy();
  });

  it('should not allow to push in array', () => {
    const mockData = [mockMenuObj];

    const subject = TestBed.inject(MenuHomeConfig);
    subject.menuTopItems = mockData;
    const results = subject.menuDuplicateChecker(mockMenuObj);
    expect(results).toBeFalsy();
  });

  it('should get the home menu with Job Analysis', () => {
    const subject = TestBed.inject(MenuHomeConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(7);
    expect(emissions[0].menuTop[4].id).toEqual('menujobAnalysis');
  });

  it('should get the home menu with quotes and orders', () => {
    const subject = TestBed.inject(MenuHomeConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(7);
    expect(emissions[0].menuTop[5].id).toEqual('menuQuotesAndOrders');
  });

  it('should get the home menu with price file processing', () => {
    const subject = TestBed.inject(MenuHomeConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(7);
    expect(emissions[0].menuTop[6].id).toEqual('menuPriceFileProcessing');
  });

  it('should allow to push in array ', () => {
    const mockData = [];

    const subject = TestBed.inject(MenuHomeConfig);
    subject.menuTopItems = mockData;
    const results = subject.menuDuplicateChecker(jobAnalysisMockData);
    expect(results).toBeTruthy();
  });

  it('should not allow to push in array', () => {
    const mockData = [jobAnalysisMockData];

    const subject = TestBed.inject(MenuHomeConfig);
    subject.menuTopItems = mockData;
    const results = subject.menuDuplicateChecker(jobAnalysisMockData);
    expect(results).toBeFalsy();
  });

  it('should allow to push quotes and orders in array ', () => {
    const mockData = [];

    const subject = TestBed.inject(MenuHomeConfig);
    subject.menuTopItems = mockData;
    const results = subject.menuDuplicateChecker(quotesAndOrdersMockData);
    expect(results).toBeTruthy();
  });

  it('should not allow to push quotes and orders in array', () => {
    const mockData = [quotesAndOrdersMockData];

    const subject = TestBed.inject(MenuHomeConfig);
    subject.menuTopItems = mockData;
    const results = subject.menuDuplicateChecker(quotesAndOrdersMockData);
    expect(results).toBeFalsy();
  });

  it('should allow to push price file processing in array ', () => {
    const mockData = [];

    const subject = TestBed.inject(MenuHomeConfig);
    subject.menuTopItems = mockData;
    const results = subject.menuDuplicateChecker(priceFileProcessingMockData);
    expect(results).toBeTruthy();
  });

  it('should not allow to push price file processing in array', () => {
    const mockData = [priceFileProcessingMockData];

    const subject = TestBed.inject(MenuHomeConfig);
    subject.menuTopItems = mockData;
    const results = subject.menuDuplicateChecker(priceFileProcessingMockData);
    expect(results).toBeFalsy();
  });

  it('should get the home menu with settings', () => {
    const subject = TestBed.inject(MenuHomeConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuBottom.length).toEqual(2);
    expect(emissions[0].menuBottom[1].id).toEqual('menuSettings');
  });
});
