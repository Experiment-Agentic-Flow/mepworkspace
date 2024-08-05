import { inject, TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { LivecountConnectLicenseService } from '../module-services/livecount-connect-license.service';
import { MenuDefinition } from './menu-definition';
import { MenuJobsConfig } from './menu-jobs-config';
import { AllJobsMenuService } from '../services/all-jobs-menu.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('MenuJobsConfig', () => {
  let mepAuthenticateFacade;
  let featureFlagsApi: FeatureFlagsApi;
  let livecountConnectLicenseService: LivecountConnectLicenseService;
  let estimatesFacade: EstimatesFacade;
  let allJobsService: AllJobsMenuService;

  const menuDefinitionStub = {
    projects() {
      return <Menu>{ id: 'menuProjects', link: '/projects' };
    },

    jobs() {
      return <Menu>{ id: 'menuJobs', link: '/jobs' };
    },

    attachments() {
      return <Menu>{ id: 'menuDocumentManager', link: '/attachments' };
    },

    drawings() {
      return <Menu>{ id: 'menuDrawings', link: '/drawings' };
    },

    models() {
      return <Menu>{ id: 'menuModels', link: '/models' };
    },

    graphicalTakeoff() {
      return <Menu>{ id: 'menuGraphicalTakeoff', link: '/graphical-takeoff' };
    },

    quantityTakeoff() {
      return <Menu>{ id: 'menuQuantityTakeoff', link: '/quantity-takeoff' };
    },

    settings() {
      return <Menu>{ id: 'menuSettings', link: '/settings' };
    },

    allJobs() {
      return <Menu>{ id: 'menuAllJobs', link: '/allJobs' };
    },

    separator() {
      return <Menu>{ isSeparator: true };
    },
  };

  beforeEach(() => {
    mepAuthenticateFacade = MockService(MepAuthenticateFacade, {
      hasIdToken$: EMPTY,
    });
    spyOnAllFunctions(mepAuthenticateFacade);
    featureFlagsApi = MockService(FeatureFlagsApi, {
      featureFlagData$: of({ LC_3dQuantityTakeoff: false } as FeatureToggleData),
    });

    livecountConnectLicenseService = MockService(LivecountConnectLicenseService, {
      enableTrimbleConnectProjects$: of(false),
    });

    allJobsService = MockService(AllJobsMenuService);
    spyOnAllFunctions(allJobsService);
    allJobsService.allJobsMenu$ = of([menuDefinitionStub.allJobs()]);

    estimatesFacade = MockService(EstimatesFacade, {
      selectedEstimateId$: of('selectedEstimateId'),
      selectedEstimate$: EMPTY,
    });
    spyOnAllFunctions(estimatesFacade);

    TestBed.configureTestingModule({
      providers: [
        MenuJobsConfig,
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: LivecountConnectLicenseService, useValue: livecountConnectLicenseService },
        { provide: MenuDefinition, useFactory: () => MockService(MenuDefinition, menuDefinitionStub) },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
        { provide: AllJobsMenuService, useValue: allJobsService },
      ],
    });
  });

  it('should create', inject([MenuJobsConfig], (service: MenuJobsConfig) => {
    expect(service).toBeTruthy();
  }));

  it('should include the AllJobs, Projects, Job, Drawings and GraphicalTakeoff when is standalone browser app (has id token) and projects are enabled', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.hasIdToken$ = of(true);
    const livecountConnectLicenseService = TestBed.inject(LivecountConnectLicenseService);
    livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(true);
    const subject = TestBed.inject(MenuJobsConfig);

    const emissions = [];
    const menuOptions = subject.getMenuItems();
    menuOptions.subscribe((opt: MenuOptions) => {
      emissions.push(opt);
    });

    expect(emissions[0].menuTop[0].id).toEqual('menuAllJobs');
    expect(emissions[0].menuTop[1].id).toEqual('menuProjects');
    expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[3].id).toEqual('menuJobs');
    expect(emissions[0].menuTop[4].id).toEqual('menuDocumentManager');
    expect(emissions[0].menuTop[5].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[6].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[7].id).toEqual('menuGraphicalTakeoff');
  });

  it('should include Document Manager, Drawings and GraphicalTakeoff when is not standalone browser app (has id token) and projects are enabled', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.hasIdToken$ = of(false);
    const livecountConnectLicenseService = TestBed.inject(LivecountConnectLicenseService);
    livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(true);
    const subject = TestBed.inject(MenuJobsConfig);

    const emissions = [];
    const menuOptions = subject.getMenuItems();
    menuOptions.subscribe((opt: MenuOptions) => {
      emissions.push(opt);
    });

    expect(emissions[0].menuTop[0].id).toEqual('menuDocumentManager');
    expect(emissions[0].menuTop[1].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[2].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[3].id).toEqual('menuGraphicalTakeoff');
  });
  it('should include AllJobs, Job, Drawings and GraphicalTakeoff when is standalone browser app (has id token) and projects are not enabled', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.hasIdToken$ = of(true);
    const livecountConnectLicenseService = TestBed.inject(LivecountConnectLicenseService);
    livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(false);
    const subject = TestBed.inject(MenuJobsConfig);

    const emissions = [];
    const menuOptions = subject.getMenuItems();
    menuOptions.subscribe((opt: MenuOptions) => {
      emissions.push(opt);
    });

    expect(emissions[0].menuTop[0].id).toEqual('menuAllJobs');
    expect(emissions[0].menuTop[1].id).toEqual('menuJobs');
    expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[3].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[4].id).toEqual('menuGraphicalTakeoff');
  });

  it('should not include the AllJobs, Projects and Job when is not standalone browser app (does not have id token) and projects are not enabled', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.hasIdToken$ = of(false);
    const livecountConnectLicenseService = TestBed.inject(LivecountConnectLicenseService);
    livecountConnectLicenseService.enableTrimbleConnectProjects$ = of(false);
    const subject = TestBed.inject(MenuJobsConfig);

    const emissions = [];
    const menuOptions = subject.getMenuItems();
    menuOptions.subscribe((opt: MenuOptions) => {
      emissions.push(opt);
    });

    expect(emissions.find((item) => item.id === 'menuAllJobs')).toBeFalsy();
    expect(emissions.find((item) => item.id === 'menuProjects')).toBeFalsy();
    expect(emissions.find((item) => item.id === 'menuJobs')).toBeFalsy();
    expect(emissions.find((item) => item.isSeparator)).toBeFalsy();
    expect(emissions[0].menuTop[0].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[1].id).toEqual('menuGraphicalTakeoff');
  });

  it('should include Models and Quantity takeoff when LC_3dQuantityTakeoff Feature flag enabled', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.hasIdToken$ = of(true);
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    licenseFacade.featureFlagData$ = of({ LC_3dQuantityTakeoff: true } as FeatureToggleData);
    const subject = TestBed.inject(MenuJobsConfig);

    const emissions = [];
    const menuOptions = subject.getMenuItems();
    menuOptions.subscribe((opt: MenuOptions) => {
      emissions.push(opt);
    });

    expect(emissions[0].menuTop[0].id).toEqual('menuAllJobs');
    expect(emissions[0].menuTop[1].id).toEqual('menuJobs');
    expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[3].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[4].id).toEqual('menuModels');
    expect(emissions[0].menuTop[5].id).toEqual('menuQuantityTakeoff');
  });

  it('should not include Models and Quantity takeoff when LC_3dQuantityTakeoff Feature flag disabled', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.hasIdToken$ = of(true);
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    licenseFacade.featureFlagData$ = of({ LC_3dQuantityTakeoff: false } as FeatureToggleData);
    const subject = TestBed.inject(MenuJobsConfig);

    const emissions = [];
    const menuOptions = subject.getMenuItems();
    menuOptions.subscribe((opt: MenuOptions) => {
      emissions.push(opt);
    });

    expect(emissions[0].menuTop[0].id).toEqual('menuAllJobs');
    expect(emissions[0].menuTop[1].id).toEqual('menuJobs');
    expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[3].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[4].id).toEqual('menuGraphicalTakeoff');
  });

  it('should include Quantity takeoff when LiveCount_TakeoffManager Feature flag enabled', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.hasIdToken$ = of(true);
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    featureFlagsApi.featureFlagData$ = of({ LiveCount_Models: true, LiveCount_TakeoffManager: true } as FeatureToggleData);
    const subject = TestBed.inject(MenuJobsConfig);

    const emissions = [];
    const menuOptions = subject.getMenuItems();
    menuOptions.subscribe((opt: MenuOptions) => {
      emissions.push(opt);
    });

    expect(emissions[0].menuTop[0].id).toEqual('menuAllJobs');
    expect(emissions[0].menuTop[1].id).toEqual('menuJobs');
    expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[3].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[4].id).toEqual('menuModels');
    expect(emissions[0].menuTop[5].id).toEqual('menuGraphicalTakeoff');
    expect(emissions[0].menuTop[6].id).toEqual('menuQuantityTakeoff');
  });

  it('should not include Quantity takeoff when LiveCount_TakeoffManager Feature flag disabled', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.hasIdToken$ = of(true);
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    featureFlagsApi.featureFlagData$ = of({ LiveCount_Models: true, LiveCount_TakeoffManager: false } as FeatureToggleData);
    const subject = TestBed.inject(MenuJobsConfig);

    const emissions = [];
    const menuOptions = subject.getMenuItems();
    menuOptions.subscribe((opt: MenuOptions) => {
      emissions.push(opt);
    });

    expect(emissions[0].menuTop[0].id).toEqual('menuAllJobs');
    expect(emissions[0].menuTop[1].id).toEqual('menuJobs');
    expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[3].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[4].id).toEqual('menuModels');
    expect(emissions[0].menuTop[5].id).toEqual('menuGraphicalTakeoff');
  });

  it('should not include Models and Quantity takeoff when feature flag data is undefined', () => {
    const mepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.hasIdToken$ = of(true);
    const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
    featureFlagsApi.featureFlagData$ = of(undefined);
    const subject = TestBed.inject(MenuJobsConfig);

    const emissions = [];
    const menuOptions = subject.getMenuItems();
    menuOptions.subscribe((opt: MenuOptions) => {
      emissions.push(opt);
    });

    expect(emissions[0].menuTop[0].id).toEqual('menuAllJobs');
    expect(emissions[0].menuTop[1].id).toEqual('menuJobs');
    expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[3].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[4].id).toEqual('menuGraphicalTakeoff');
  });
});
