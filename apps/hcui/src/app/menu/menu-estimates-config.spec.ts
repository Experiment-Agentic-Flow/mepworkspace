import { TestBed, inject } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { ProjectsFacade } from '@hcworkspace/hcui/projects/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { HideSystemsService } from '../services/hide-systems.service';
import { Menu } from './menu';
import { MenuDefinition } from './menu-definition';
import { MenuEstimatesConfig } from './menu-estimates-config';
import { PhysicalDrawing } from '@hcworkspace/data-models/estimate-models';
import { MenuOptions } from './menu-options';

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
    systems() {
      return <any>{ id: 'menuSystems', link: '/systems' };
    },
    ticksheet() {
      return <any>{ id: 'menuTicksheet', link: '/ticksheet' };
    },
    takeoff() {
      return <any>{ id: 'menuTakeoff', link: '/takeoff' };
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
    sites() {
      return <any>{ id: 'menuSites', link: '/sites' };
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
    myDistributors() {
      return <any>{ id: 'menuMyDistributors', link: '/mydistributors' };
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
      return <any>{ id: 'menuAttachments', link: '/attachments' };
    },
    projects() {
      return <any>{ id: 'menuProjects', link: '/projects' };
    },
    separator() {
      return <any>{ isSeparator: true };
    },
  };

  const estimateFacadeStub = {
    selectedEstimate$: of(<any>{ physicalDrawings: [], version: undefined }),
    estimateSetupUrlForEstimate$: of(undefined),
  };

  const drawingFacadeStub = {
    selectedDrawing$: of(<any>[]),
    allDrawings$: of(<any>[]),
  };

  const licenseFacadeStub = {
    featureProjectAttachments$: of(false),
    featureProjects$: of(false),
    featureScheduleItems$: of(false),
    featureDistributorManagement$: of(false),
  };

  const hideSystemsServiceStub = {
    checkHideSystems() {
      return of(true);
    },
  };

  const projectsFacadeStub = {
    selectedProjectId$: of(undefined)
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MenuEstimatesConfig,
        { provide: MenuDefinition, useFactory: () => MockService(MenuDefinition, menuDefinitionStub) },
        { provide: LicenseFacade, useFactory: () => MockService(LicenseFacade, licenseFacadeStub) },
        { provide: EstimatesFacade, useFactory: () => MockService(EstimatesFacade, estimateFacadeStub) },
        { provide: DrawingsFacade, useFactory: () => MockService(DrawingsFacade, drawingFacadeStub) },
        { provide: HideSystemsService, useFactory: () => MockService(HideSystemsService, hideSystemsServiceStub) },
        { provide: ProjectsFacade, useFactory: () => MockService(ProjectsFacade, projectsFacadeStub) }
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

      const subject = TestBed.inject(MenuEstimatesConfig);

      const emissions = [];
      subject.menuOptions$.subscribe((opt: MenuOptions) => {
        emissions.push(opt);
      });

      expect(emissions[0].menuTop[0].id).toEqual('menuEstimates');
      expect(emissions[0].menuTop[1].id).toEqual('menuAttachments');
      expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
      expect(emissions[0].menuTop[3].id).toEqual('menuDrawings');
    })
  );

  [1, undefined, null].forEach((estimateVersion) =>
    it('should not include the Drawings link for v1 estimates with physical drawings', () => {
      const estimatesFacade = TestBed.inject(EstimatesFacade);
      estimatesFacade.selectedEstimate$ = of(<any>{
        physicalDrawings: [<PhysicalDrawing>{ name: 'name', id: '123' }],
        version: estimateVersion,
      });

      const subject = TestBed.inject(MenuEstimatesConfig);

      const emissions = [];
      subject.menuOptions$.subscribe((v: MenuOptions) => {
        emissions.push(v);
      });

      expect(emissions[0].menuTop[3].id).not.toEqual('menuDrawings');
      expect(emissions[0].menuTop[3].id).toEqual('menuTicksheet');
    })
  );

  it('should not include the Systems link when featureScheduleItems$ is false and checkHideSystems() returns true', () => {
    const subject = TestBed.inject(MenuEstimatesConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(7);
    expect(emissions[0].menuTop[0].id).toEqual('menuEstimates');
    expect(emissions[0].menuTop[1].id).toEqual('menuAttachments');
    expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[3].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[4].id).toEqual('menuTicksheet');
    expect(emissions[0].menuTop[5].id).toEqual('menuSummary');
    expect(emissions[0].menuTop[6].id).toEqual('menuOldCloseout');
  });

  it('should show the estimate-closeout menu when featureScheduleItems$ is false and checkHideSystems() returns true and selectedEstimateVersion is 2', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(<any>{ physicalDrawings: [], version: 2 });

    const subject = TestBed.inject(MenuEstimatesConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(7);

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

  it('should show the old closeout when featureScheduleItems$ is false and checkHideSystems() returns true and selectedEstimateVersion is 1', () => {
    const subject = TestBed.inject(MenuEstimatesConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    let menuOldCloseout: Menu = undefined;
    emissions[0].menuTop.forEach((m: Menu) => {
      if (m.id === 'menuOldCloseout') {
        menuOldCloseout = m;
      }
    });

    expect(menuOldCloseout).toBeDefined();
    expect(menuOldCloseout.link).toEqual('/closeout');
    expect(emissions[0].menuTop.length).toEqual(7);
    expect(emissions[0].menuTop[0].id).toEqual('menuEstimates');
    expect(emissions[0].menuTop[1].id).toEqual('menuAttachments');
    expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[3].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[4].id).toEqual('menuTicksheet');
    expect(emissions[0].menuTop[5].id).toEqual('menuSummary');
    expect(emissions[0].menuTop[6].id).toEqual('menuOldCloseout');
  });

  it('should include the Systems link when featureScheduleItems$ is false', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(<any>{ physicalDrawings: [], version: 2 });

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureScheduleItems$ = of(false);

    const hideSystemsService = TestBed.inject(HideSystemsService);
    spyOn(hideSystemsService, 'checkHideSystems').and.returnValue(of(false));

    const drawingsFacade = TestBed.inject(DrawingsFacade);
    drawingsFacade.allDrawings$ = of(<any>[{ isDigitalDrawing: true }]);

    const subject = TestBed.inject(MenuEstimatesConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(8);
    expect(emissions[0].menuTop[0].id).toEqual('menuEstimates');
    expect(emissions[0].menuTop[1].id).toEqual('menuAttachments');
    expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[3].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[4].id).toEqual('menuSystems');
    expect(emissions[0].menuTop[5].id).toEqual('menuGraphicalTakeoff');
    expect(emissions[0].menuTop[6].id).toEqual('menuSummary');
    expect(emissions[0].menuTop[7].id).toEqual('menuCloseout');
  });

  it('should include the GraphicalTakeoff link when estimate version is 2 and has digital drawing', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(<any>{ physicalDrawings: [], version: 2 });

    const hideSystemsService = TestBed.inject(HideSystemsService);
    spyOn(hideSystemsService, 'checkHideSystems').and.returnValue(of(false));

    const drawingsFacade = TestBed.inject(DrawingsFacade);
    drawingsFacade.allDrawings$ = of(<any>[{ isDigitalDrawing: true }]);

    const subject = TestBed.inject(MenuEstimatesConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(8);
    expect(emissions[0].menuTop[0].id).toEqual('menuEstimates');
    expect(emissions[0].menuTop[1].id).toEqual('menuAttachments');
    expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[3].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[4].id).toEqual('menuSystems');
    expect(emissions[0].menuTop[5].id).toEqual('menuGraphicalTakeoff');
    expect(emissions[0].menuTop[6].id).toEqual('menuSummary');
    expect(emissions[0].menuTop[7].id).toEqual('menuCloseout');
  });

  it('should include the EstimateTakeoff link when estimate version is 2 and no digital drawing', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(<any>{ physicalDrawings: [], version: 2 });

    const hideSystemsService = TestBed.inject(HideSystemsService);
    spyOn(hideSystemsService, 'checkHideSystems').and.returnValue(of(false));

    const subject = TestBed.inject(MenuEstimatesConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(8);
    expect(emissions[0].menuTop[0].id).toEqual('menuEstimates');
    expect(emissions[0].menuTop[1].id).toEqual('menuAttachments');
    expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[3].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[4].id).toEqual('menuSystems');
    expect(emissions[0].menuTop[5].id).toEqual('menuEstimateTakeoff');
    expect(emissions[0].menuTop[6].id).toEqual('menuSummary');
    expect(emissions[0].menuTop[7].id).toEqual('menuCloseout');
  });

  describe('attachments link', () => {
    ['123456', undefined, null, ""].forEach((projectId) =>
      it('should include the attachments link in the following scenarios',() => {
        const estimatesFacade = TestBed.inject(EstimatesFacade);
        estimatesFacade.selectedEstimate$ = of(<any>{ physicalDrawings: [], version: 2 });

        const projectsFacade = TestBed.inject(ProjectsFacade);
        projectsFacade.selectedProjectId$ = of(projectId);

        const hideSystemsService = TestBed.inject(HideSystemsService);
        spyOn(hideSystemsService, 'checkHideSystems').and.returnValue(of(false));

        const subject = TestBed.inject(MenuEstimatesConfig);

        const emissions = [];
        subject.menuOptions$.subscribe((v) => {
          emissions.push(v);
        });
        expect(emissions[0].menuTop[0].id).toEqual('menuEstimates');
        expect(emissions[0].menuTop[1].id).toEqual('menuAttachments');
        expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
        expect(emissions[0].menuTop[3].id).toEqual('menuDrawings');
        expect(emissions[0].menuTop[4].id).toEqual('menuSystems');
        expect(emissions[0].menuTop[5].id).toEqual('menuEstimateTakeoff');
        expect(emissions[0].menuTop[6].id).toEqual('menuSummary');
        expect(emissions[0].menuTop[7].id).toEqual('menuCloseout');
      })
    );

    ['noproject',"123456", null, ""].forEach((projectId) =>
      it('should not include the attachments link in the following scenarios',() => {
        const estimatesFacade = TestBed.inject(EstimatesFacade);
        estimatesFacade.selectedEstimate$ = of(<any>{ physicalDrawings: [], version: 2 });

        const projectsFacade = TestBed.inject(ProjectsFacade);
        projectsFacade.selectedProjectId$ = of("123456");

        const hideSystemsService = TestBed.inject(HideSystemsService);
        spyOn(hideSystemsService, 'checkHideSystems').and.returnValue(of(false));

        const subject = TestBed.inject(MenuEstimatesConfig);

        const emissions = [];
        subject.menuOptions$.subscribe((v) => {
          emissions.push(v);
        });

        expect(emissions[0].menuTop.length).toEqual(8);
        expect(emissions[0].menuTop[0].id).toEqual('menuEstimates');
        expect(emissions[0].menuTop[1].id).toEqual('menuAttachments');
        expect(emissions[0].menuTop[2].isSeparator).toBeTruthy();
        expect(emissions[0].menuTop[3].id).toEqual('menuDrawings');
        expect(emissions[0].menuTop[4].id).toEqual('menuSystems');
        expect(emissions[0].menuTop[5].id).toEqual('menuEstimateTakeoff');
        expect(emissions[0].menuTop[6].id).toEqual('menuSummary');
        expect(emissions[0].menuTop[7].id).toEqual('menuCloseout');
      })
    );
  });

  it('should include projects link when featureProjects$ is true', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(<any>{ physicalDrawings: [], version: 2 });

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureProjects$ = of(true);

    const hideSystemsService = TestBed.inject(HideSystemsService);
    spyOn(hideSystemsService, 'checkHideSystems').and.returnValue(of(false));

    const subject = TestBed.inject(MenuEstimatesConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(10);
    expect(emissions[0].menuTop[0].id).toEqual('menuProjects');
    expect(emissions[0].menuTop[1].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[2].id).toEqual('menuEstimates');
    expect(emissions[0].menuTop[3].id).toEqual('menuAttachments');
    expect(emissions[0].menuTop[4].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[5].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[6].id).toEqual('menuSystems');
    expect(emissions[0].menuTop[7].id).toEqual('menuEstimateTakeoff');
    expect(emissions[0].menuTop[8].id).toEqual('menuSummary');
    expect(emissions[0].menuTop[9].id).toEqual('menuCloseout');
  });

  it('should include distributor management link when featureDistributorManagement$ is true', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(<any>{ physicalDrawings: [], version: 2 });

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureProjects$ = of(true);
    licenseFacade.featureDistributorManagement$ = of(true);

    const subject = TestBed.inject(MenuEstimatesConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuBottom.length).toEqual(3);
    expect(emissions[0].menuBottom[0].id).toEqual('menuMycontent');
    expect(emissions[0].menuBottom[1].id).toEqual('menuMyDistributors');
    expect(emissions[0].menuBottom[2].id).toEqual('menuContacts');
  });

  it('should append the projectId to the estimates link if featureProjects$ is true', () => {
    const estimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimate$ = of(<any>{ physicalDrawings: [], version: 2 });

    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureProjects$ = of(true);

    const projectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProjectId$ = of("123456");

    const hideSystemsService = TestBed.inject(HideSystemsService);
    spyOn(hideSystemsService, 'checkHideSystems').and.returnValue(of(false));

    const subject = TestBed.inject(MenuEstimatesConfig);

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(10);
    expect(emissions[0].menuTop[0].id).toEqual('menuProjects');
    expect(emissions[0].menuTop[1].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[2].link).toEqual('/estimates/123456');
    expect(emissions[0].menuTop[3].id).toEqual('menuAttachments');
    expect(emissions[0].menuTop[4].isSeparator).toBeTruthy();
    expect(emissions[0].menuTop[5].id).toEqual('menuDrawings');
    expect(emissions[0].menuTop[6].id).toEqual('menuSystems');
    expect(emissions[0].menuTop[7].id).toEqual('menuEstimateTakeoff');
    expect(emissions[0].menuTop[8].id).toEqual('menuSummary');
    expect(emissions[0].menuTop[9].id).toEqual('menuCloseout');
  });
});
