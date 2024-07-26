import { inject, TestBed } from '@angular/core/testing';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { MyContentMenuService } from '../services/my-content-menu.service';
import { MenuDefinition } from './menu-definition';
import { MenuEstimatesConfig } from './menu-estimates-config';
import { AllEstimatesMenuService } from '../services/all-estimates-menu.service';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { WbsStateService, WbsFacade, WbsTreeResponse } from '@hcworkspace/hcui/wbs/data-access';
import { CompanySettings, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('MenuEstimatesConfig', () => {
  const menuDefinitionStub = {
    estimates() {
      return <any>{ id: 'menuEstimates', link: '/estimates' };
    },
    estimatesHome() {
      return <any>{ id: 'menuEstimates', link: '/estimates' };
    },
    drawings() {
      return <any>{ id: 'menuDrawings', link: '/drawings' };
    },
    graphicalTakeoff() {
      return <any>{ id: 'menuGraphicalTakeoff', link: '/graphical-takeoff' };
    },
    estimateTakeoff() {
      return <any>{ id: 'menuEstimateTakeoff', link: '/estimate-takeoff/search' };
    },
    summary() {
      return <any>{ id: 'menuSummary', link: '/summary' };
    },
    myContent() {
      return <any>{ id: 'menuMycontent', link: '/mycontent' };
    },
    contacts() {
      return <any>{ id: 'menuContacts', link: '/contacts' };
    },
    prelims() {
      return <any>{ id: 'menuGeneralExpenses' };
    },
    rentalEquipment() {
      return <any>{ id: 'menuRentalEquipment' };
    },
    subContractors() {
      return <any>{ id: 'menuSubContractors' };
    },
    finalPricing() {
      return <any>{ id: 'menuFinalPricing' };
    },
    labor() {
      return <any>{ id: 'menuLabor' };
    },
    closeout() {
      return <any>{
        id: 'menuCloseout',
        link: '/estimate-closeout',
        items: [this.labor(), this.rentalEquipment(), this.prelims(), this.subContractors(), this.finalPricing()],
      };
    },
    oldCloseout() {
      return <any>{ id: 'menuOldCloseout', link: '/closeout' };
    },
    attachments() {
      return <any>{ id: 'menuDocumentManager', link: '/attachments' };
    },
    projects() {
      return <any>{ id: 'menuProjects', link: '/projects' };
    },
    separator() {
      return <any>{ isSeparator: true };
    },
    allEstimates() {
      return { id: 'menuAllEstimates' } as Menu;
    },
    estimateWBS() {
      return { id: 'menuEstimateWBS', link: '/estimatewbs' } as Menu;
    },
  };

  const myContentMenuServiceStub = {
    myContentManagement$: of({ id: 'menuMycontent' } as Menu),
  };

  const estimateFacadeStub = {
    selectedEstimate$: of(<any>{ physicalDrawings: [], version: undefined }),
  };

  const drawingFacadeStub = {
    selectedDrawing$: of(<any>[]),
    allActiveDrawings$: of(<any>[]),
  };

  const featureFlagsApiStub = {
    featureProjectAttachments$: of(false),
    featureDistributorManagement$: of(false),
    featureEstimateLevelWBS$: of(false),
  };

  const projectsFacadeStub = {
    selectedProjectId$: of(undefined),
  };

  const myAllEstimatesMenuServiceStub = {
    allEstimatesManagement$: of([{ id: 'menuAllEstimates' } as Menu]),
  };

  const region = 'UK';
  const companyCategories = [
    <WbsTreeResponse>{
      forestId: 'forestId',
      id: 'treeId1',
      name: 'WorkBreakdown1',
      industry: DiscriminatorIndustry.Electrical,
      region: region,
    },
  ];
  const companySettings: CompanySettings = <any>{
    region: region,
    selectedIndustries: [],
  };

  const wbsStateServiceStub: WbsStateService = <any>{
    get featureProFixedWBS$() {
      return of([false]);
    },
    get companySettings$() {
      return of(companySettings);
    },
    get featureHvacIndustry$() {
      return of([true]);
    },
  };

  const wbsFacadeStub: WbsFacade = <any>{
    getCompanyCategoriesWithoutTier() { return of(companyCategories); },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MenuEstimatesConfig,
        { provide: MenuDefinition, useFactory: () => MockService(MenuDefinition, menuDefinitionStub) },
        {
          provide: MyContentMenuService,
          useFactory: () => MockService(MyContentMenuService, myContentMenuServiceStub),
        },
        { provide: FeatureFlagsApi, useFactory: () => MockService(FeatureFlagsApi, featureFlagsApiStub) },
        { provide: EstimatesFacade, useFactory: () => MockService(EstimatesFacade, estimateFacadeStub) },
        { provide: DrawingsFacade, useFactory: () => MockService(DrawingsFacade, drawingFacadeStub) },
        { provide: ProjectsFacade, useFactory: () => MockService(ProjectsFacade, projectsFacadeStub) },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        { provide: WbsStateService, useFactory: () => wbsStateServiceStub },
        {
          provide: AllEstimatesMenuService,
          useFactory: () => MockService(AllEstimatesMenuService, myAllEstimatesMenuServiceStub),
        },
      ],
    });
  });

  it('should create', inject([MenuEstimatesConfig], (service: MenuEstimatesConfig) => {
    expect(service).toBeTruthy();
  }));

  [<PhysicalDrawing>{ name: 'name', id: '123' }, []].forEach((phDrawings) =>
    it('should include the Drawings link when estimate version is 2 and it has or not physical drawings', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimate$ = of(<any>{ physicalDrawings: phDrawings, version: 2 });
      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProjectId$ = of('1');

      const subject = TestBed.inject(MenuEstimatesConfig);

      const emissions = [];
      subject.menuOptions$.subscribe((opt: MenuOptions) => {
        emissions.push(opt);
      });

      expect(emissions[0].menuTop.length).toEqual(10);
      expect(emissions[0].menuTop[0].id).toEqual('menuAllEstimates');
      expect(emissions[0].menuTop[1].id).toEqual('menuProjects');
      expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
      expect(emissions[0].menuTop[3].id).toEqual('menuEstimates');
      expect(emissions[0].menuTop[4].id).toEqual('menuDocumentManager');
      expect(emissions[0].menuTop[5].isSeparator).toBeTruthy();
      expect(emissions[0].menuTop[6].id).toEqual('menuDrawings');
    })
  );

  [<PhysicalDrawing>{ name: 'name', id: '123' }, []].forEach((phDrawings) =>
    it('should include the Drawings link when estimate version is 2 and it has or not physical drawings', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimate$ = of({ physicalDrawings: phDrawings, version: 2 } as Estimate);
      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProjectId$ = of('1');

      const subject = TestBed.inject(MenuEstimatesConfig);

      const emissions = [];
      subject.menuOptions$.subscribe((opt: MenuOptions) => {
        emissions.push(opt);
      });

      expect(emissions[0].menuTop.length).toEqual(10);
      expect(emissions[0].menuTop[0].id).toEqual('menuAllEstimates');
      expect(emissions[0].menuTop[1].id).toEqual('menuProjects');
      expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
      expect(emissions[0].menuTop[3].id).toEqual('menuEstimates');
      expect(emissions[0].menuTop[4].id).toEqual('menuDocumentManager');
      expect(emissions[0].menuTop[5].isSeparator).toBeTruthy();
      expect(emissions[0].menuTop[6].id).toEqual('menuDrawings');
    })
  );

  [1, undefined, null].forEach((estimateVersion) =>
    it('should not include the Drawings link for v1 estimates with physical drawings', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimate$ = of(<any>{
        physicalDrawings: [<PhysicalDrawing>{ name: 'name', id: '123' }],
        version: estimateVersion,
      });

      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProjectId$ = of('1');

      const subject = TestBed.inject(MenuEstimatesConfig);

      const emissions = [];
      subject.menuOptions$.subscribe((v: MenuOptions) => {
        emissions.push(v);
      });

      expect(emissions[0].menuTop[5].id).not.toEqual('menuDrawings');
    })
  );

  it('should show the estimate-closeout menu when selectedEstimateVersion is 2', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(<any>{ physicalDrawings: [], version: 2 });
    const projectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProjectId$ = of('1');
    const subject = TestBed.inject(MenuEstimatesConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(10);

    let menuEstimateCloseout: Menu = undefined;
    emissions[0].menuTop.forEach((m: Menu) => {
      if (m.id === 'menuCloseout') {
        menuEstimateCloseout = m;
      }
    });

    expect(menuEstimateCloseout).toBeDefined();
    expect(menuEstimateCloseout.link).toEqual('/estimate-closeout');
    expect(menuEstimateCloseout.items.length).toEqual(5);
    expect(menuEstimateCloseout.items[0].id).toEqual('menuLabor');
    expect(menuEstimateCloseout.items[1].id).toEqual('menuRentalEquipment');
    expect(menuEstimateCloseout.items[2].id).toEqual('menuGeneralExpenses');
    expect(menuEstimateCloseout.items[3].id).toEqual('menuSubContractors');
    expect(menuEstimateCloseout.items[4].id).toEqual('menuFinalPricing');
  });

  it('should include the GraphicalTakeoff link when estimate version is 2 and has digital drawing', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of({ physicalDrawings: [], version: 2 } as Estimate);

    const drawingsFacade = TestBed.inject(DrawingsFacade);
    drawingsFacade.allActiveDrawings$ = of([{ isDigitalDrawing: true }] as Drawing[]);
    const projectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProjectId$ = of('1');
    const subject = TestBed.inject(MenuEstimatesConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(10);
    expect(emissions[0].menuTop[0].id).toEqual('menuAllEstimates');
    expect(emissions[0].menuTop[1].id).toEqual('menuProjects');
    expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[3].id).toEqual('menuEstimates');
    expect(emissions[0].menuTop[4].id).toEqual('menuDocumentManager');
    expect(emissions[0].menuTop[5].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[6].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[7].id).toEqual('menuGraphicalTakeoff');
    expect(emissions[0].menuTop[8].id).toEqual('menuSummary');
    expect(emissions[0].menuTop[9].id).toEqual('menuCloseout');
  });

  it('should include the EstimateTakeoff link when estimate version is 2 and no digital drawing', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(<any>{ physicalDrawings: [], version: 2 });

    const projectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProjectId$ = of('1');

    const subject = TestBed.inject(MenuEstimatesConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(10);
    expect(emissions[0].menuTop[0].id).toEqual('menuAllEstimates');
    expect(emissions[0].menuTop[1].id).toEqual('menuProjects');
    expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[3].id).toEqual('menuEstimates');
    expect(emissions[0].menuTop[4].id).toEqual('menuDocumentManager');
    expect(emissions[0].menuTop[5].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[6].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[7].id).toEqual('menuEstimateTakeoff');
    expect(emissions[0].menuTop[8].id).toEqual('menuSummary');
    expect(emissions[0].menuTop[9].id).toEqual('menuCloseout');
  });

  it('should include the EstimateTakeoff link when estimate version is 2 and no digital drawing', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of({ physicalDrawings: [], version: 2 } as Estimate);

    const projectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProjectId$ = of('1');

    const subject = TestBed.inject(MenuEstimatesConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(10);
    expect(emissions[0].menuTop[0].id).toEqual('menuAllEstimates');
    expect(emissions[0].menuTop[1].id).toEqual('menuProjects');
    expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[3].id).toEqual('menuEstimates');
    expect(emissions[0].menuTop[4].id).toEqual('menuDocumentManager');
    expect(emissions[0].menuTop[5].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[6].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[7].id).toEqual('menuEstimateTakeoff');
    expect(emissions[0].menuTop[8].id).toEqual('menuSummary');
    expect(emissions[0].menuTop[9].id).toEqual('menuCloseout');
  });

  it('should include the attachments link', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(<any>{ physicalDrawings: [], version: 2 });
    const projectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProjectId$ = of("projectId");

    const subject = TestBed.inject(MenuEstimatesConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });
    expect(emissions[0].menuTop[0].id).toEqual('menuAllEstimates');
    expect(emissions[0].menuTop[1].id).toEqual('menuProjects');
    expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[3].id).toEqual('menuEstimates');
    expect(emissions[0].menuTop[4].id).toEqual('menuDocumentManager');
    expect(emissions[0].menuTop[5].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[6].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[7].id).toEqual('menuEstimateTakeoff');
    expect(emissions[0].menuTop[8].id).toEqual('menuSummary');
    expect(emissions[0].menuTop[9].id).toEqual('menuCloseout');
  });

  it('should include projects link', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of({ physicalDrawings: [], version: 2 } as Estimate);
    myAllEstimatesMenuServiceStub.allEstimatesManagement$ = of([{ id: 'menuAllEstimates' } as Menu]);

    const subject = TestBed.inject(MenuEstimatesConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(10);
    expect(emissions[0].menuTop[0].id).toEqual('menuAllEstimates');
    expect(emissions[0].menuTop[1].id).toEqual('menuProjects');
    expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[3].id).toEqual('menuEstimates');
    expect(emissions[0].menuTop[4].id).toEqual('menuDocumentManager');
    expect(emissions[0].menuTop[5].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[6].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[7].id).toEqual('menuEstimateTakeoff');
    expect(emissions[0].menuTop[8].id).toEqual('menuSummary');
    expect(emissions[0].menuTop[9].id).toEqual('menuCloseout');
  });

  it('should append the projectId to the estimates link', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of({ physicalDrawings: [], version: 2 } as Estimate);
    const projectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProjectId$ = of('1');

    const subject = TestBed.inject(MenuEstimatesConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(10);
    expect(emissions[0].menuTop[0].id).toEqual('menuAllEstimates');
    expect(emissions[0].menuTop[1].id).toEqual('menuProjects');
    expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[3].link).toEqual('/1/estimates');
    expect(emissions[0].menuTop[4].id).toEqual('menuDocumentManager');
    expect(emissions[0].menuTop[5].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[6].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[7].id).toEqual('menuEstimateTakeoff');
    expect(emissions[0].menuTop[8].id).toEqual('menuSummary');
    expect(emissions[0].menuTop[9].id).toEqual('menuCloseout');
  });

  it(`should not include estimates link and include the attachments link for estimate without projectId`, () => {
    const projectId = 'noproject';
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of({ physicalDrawings: [], version: 2 } as Estimate);
    const projectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProjectId$ = of(projectId);

    const subject = TestBed.inject(MenuEstimatesConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop[0].id).toEqual('menuAllEstimates');
    expect(emissions[0].menuTop[1].id).toEqual('menuProjects');
    expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[3].id).toEqual('menuDocumentManager');
    expect(emissions[0].menuTop[4].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[5].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[6].id).toEqual('menuEstimateTakeoff');
    expect(emissions[0].menuTop[7].id).toEqual('menuSummary');
    expect(emissions[0].menuTop[8].id).toEqual('menuCloseout');
  });

  it(`should include estimates link for estimate with projectId`, () => {
    const projectId = '123456';
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of({ physicalDrawings: [], version: 2 } as Estimate);
    const projectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProjectId$ = of(projectId);

    const subject = TestBed.inject(MenuEstimatesConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop[0].id).toEqual('menuAllEstimates');
    expect(emissions[0].menuTop[1].id).toEqual('menuProjects');
    expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[3].id).toEqual('menuEstimates');
    expect(emissions[0].menuTop[4].id).toEqual('menuDocumentManager');
    expect(emissions[0].menuTop[5].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[6].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[7].id).toEqual('menuEstimateTakeoff');
    expect(emissions[0].menuTop[8].id).toEqual('menuSummary');
    expect(emissions[0].menuTop[9].id).toEqual('menuCloseout');
  });

  [true, false].forEach((hvacEnabled) =>
    it(`should include estimateWbs link for estimate when "featureEstimateLevelWBS$" feature flag true and estimate not contain company wbs`, () => {
      const region = 'UK';
      const companyCategories = [
        <WbsTreeResponse>{
          forestId: 'forestId',
          id: 'treeId1',
          name: 'WorkBreakdown1',
          industry: DiscriminatorIndustry.Electrical,
          region: region,
        },
        <WbsTreeResponse>{
          forestId: 'forestId',
          id: 'treeId3',
          name: 'WorkBreakdown3',
          industry: DiscriminatorIndustry.HVAC,
          region: region,
        },
      ];
      const companySettings: CompanySettings = <any>{
        region: region,
        selectedIndustries: [
          DiscriminatorIndustry.Electrical,
          DiscriminatorIndustry.HVAC,
          DiscriminatorIndustry.Mechanical,
        ],
      };

      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(of(companySettings));
      spyOnProperty(wbsStateService, 'featureProFixedWBS$').and.returnValue(of(true));
      spyOnProperty(wbsStateService, 'featureHvacIndustry$').and.returnValue(of(hvacEnabled));

      const wbsFacade = TestBed.inject(WbsFacade);
      spyOn(wbsFacade, 'getCompanyCategoriesWithoutTier').and.returnValue(of(companyCategories));

      const workBreakdownTreeList = [
        <WorkBreakdownTree>{
          color: 'red',
          id: 'treeId2',
          name: 'WorkBreakdown',
        },
      ];

      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimate$ = of({
        physicalDrawings: [],
        workBreakdownTreeList: workBreakdownTreeList,
        version: 2,
      } as HcuiEstimate);

      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProjectId$ = of('1');

      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.featureEstimateLevelWBS$ = of(true);

      const subject = TestBed.inject(MenuEstimatesConfig);

      const emissions = [];
      subject.menuOptions$.subscribe((v) => {
        emissions.push(v);
      });

      expect(emissions[0].menuTop.length).toEqual(11);
      expect(emissions[0].menuTop[0].id).toEqual('menuAllEstimates');
      expect(emissions[0].menuTop[1].id).toEqual('menuProjects');
      expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
      expect(emissions[0].menuTop[3].id).toEqual('menuEstimates');
      expect(emissions[0].menuTop[4].id).toEqual('menuDocumentManager');
      expect(emissions[0].menuTop[5].isSeparator).toBeTruthy();
      expect(emissions[0].menuTop[6].id).toEqual('menuEstimateWBS');
      expect(emissions[0].menuTop[7].id).toEqual('menuDrawings');
      expect(emissions[0].menuTop[8].id).toEqual('menuEstimateTakeoff');
      expect(emissions[0].menuTop[9].id).toEqual('menuSummary');
      expect(emissions[0].menuTop[10].id).toEqual('menuCloseout');
    })
  );

  it(`should not include estimateWbs link for estimate when "featureEstimateLevelWBS$" feature flag false`, () => {
     const region = 'UK';

     const companySettings: CompanySettings = <any>{
       region: region,
       selectedIndustries: null,
     };

     const wbsStateService = TestBed.inject(WbsStateService);
     spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(of(companySettings));
     spyOnProperty(wbsStateService, 'featureProFixedWBS$').and.returnValue(of(false));

     const estimatesFacade = TestBed.inject(EstimatesFacade);
     estimatesFacade.selectedEstimate$ = of({
       physicalDrawings: [],
       version: 2,
     } as HcuiEstimate);

     const projectsFacade = TestBed.inject(ProjectsFacade);
     projectsFacade.selectedProjectId$ = of('1');

     const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
     featureFlagsApi.featureEstimateLevelWBS$ = of(false);

     const subject = TestBed.inject(MenuEstimatesConfig);

     const emissions = [];
     subject.menuOptions$.subscribe((v) => {
       emissions.push(v);
     });

     expect(emissions[0].menuTop.length).toEqual(10);
     expect(emissions[0].menuTop[0].id).toEqual('menuAllEstimates');
     expect(emissions[0].menuTop[1].id).toEqual('menuProjects');
     expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
     expect(emissions[0].menuTop[3].id).toEqual('menuEstimates');
     expect(emissions[0].menuTop[4].id).toEqual('menuDocumentManager');
     expect(emissions[0].menuTop[5].isSeparator).toBeTruthy();
     expect(emissions[0].menuTop[6].id).toEqual('menuDrawings');
     expect(emissions[0].menuTop[7].id).toEqual('menuEstimateTakeoff');
     expect(emissions[0].menuTop[8].id).toEqual('menuSummary');
     expect(emissions[0].menuTop[9].id).toEqual('menuCloseout');
   });

  [true, false].forEach((hvacEnabled) =>
    it(`should not include estimateWbs link for estimate when "featureEstimateLevelWBS$" feature flag true and estimate contain company wbs`, () => {
      const region = 'UK';
      const companyCategories = [
        <WbsTreeResponse>{
          forestId: 'forestId',
          id: 'treeId1',
          name: 'WorkBreakdown1',
          industry: DiscriminatorIndustry.Electrical,
          region: region,
        },
        <WbsTreeResponse>{
          forestId: 'forestId',
          id: 'treeId2',
          name: 'WorkBreakdown2',
          industry: DiscriminatorIndustry.Electrical,
          region: region,
        },
        <WbsTreeResponse>{
          forestId: 'forestId',
          id: 'treeId3',
          name: 'WorkBreakdown3',
          industry: DiscriminatorIndustry.HVAC,
          region: region,
        },
      ];
      const companySettings: CompanySettings = <any>{
        region: region,
        selectedIndustries: [
          DiscriminatorIndustry.Electrical,
          DiscriminatorIndustry.HVAC,
          DiscriminatorIndustry.Mechanical,
        ],
      };

      const wbsStateService = TestBed.inject(WbsStateService);
      spyOnProperty(wbsStateService, 'companySettings$').and.returnValue(of(companySettings));
      spyOnProperty(wbsStateService, 'featureProFixedWBS$').and.returnValue(of(true));
      spyOnProperty(wbsStateService, 'featureHvacIndustry$').and.returnValue(of(hvacEnabled));

      const wbsFacade = TestBed.inject(WbsFacade);
      spyOn(wbsFacade, 'getCompanyCategoriesWithoutTier').and.returnValue(of(companyCategories));

      const workBreakdownTreeList = [
        <WorkBreakdownTree>{
          color: 'red',
          id: 'treeId2',
          name: 'WorkBreakdown',
        },
      ];

      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimate$ = of({
        physicalDrawings: [],
        workBreakdownTreeList: workBreakdownTreeList,
        version: 2,
      } as HcuiEstimate);

      const projectsFacade = TestBed.inject(ProjectsFacade);
      projectsFacade.selectedProjectId$ = of('1');

      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.featureEstimateLevelWBS$ = of(true);

      const subject = TestBed.inject(MenuEstimatesConfig);

      const emissions = [];
      subject.menuOptions$.subscribe((v) => {
        emissions.push(v);
      });

      expect(emissions[0].menuTop.length).toEqual(10);
      expect(emissions[0].menuTop[0].id).toEqual('menuAllEstimates');
      expect(emissions[0].menuTop[1].id).toEqual('menuProjects');
      expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
      expect(emissions[0].menuTop[3].id).toEqual('menuEstimates');
      expect(emissions[0].menuTop[4].id).toEqual('menuDocumentManager');
      expect(emissions[0].menuTop[5].isSeparator).toBeTruthy();
      expect(emissions[0].menuTop[6].id).toEqual('menuDrawings');
      expect(emissions[0].menuTop[7].id).toEqual('menuEstimateTakeoff');
      expect(emissions[0].menuTop[8].id).toEqual('menuSummary');
      expect(emissions[0].menuTop[9].id).toEqual('menuCloseout');
    })
  );
});
