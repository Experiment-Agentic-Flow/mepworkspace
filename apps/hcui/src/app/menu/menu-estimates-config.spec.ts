import { TestBed, inject } from '@angular/core/testing';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { EMPTY, of } from 'rxjs';
import { HideSystemsService } from '../services/hide-systems.service';
import { Menu } from './menu';
import { MenuDefinition } from './menu-definition';
import { MenuEstimatesConfig } from './menu-estimates-config';

describe('MenuEstimatesConfig', () => {
  const menuDefinitionStub = {
    estimates() {},
    drawings() {},
    systems() {},
    ticksheet() {},
    takeoff() {},
    graphicalTakeoff() {},
    estimateTakeoff() {},
    summary() {},
    closeout() {},
    oldCloseout() {},
    myContent() {},
    contacts() {},
    sites() {},
    attachments() {},
    projects() {},
    separator() {},
  };
  const estimateFacadeStub: EstimatesFacade = <any>{
    selectedEstimate$: of({ physicalDrawings: [] }),
    estimateSetupUrlForEstimate$: of(undefined),
  };

  const drawingFacadeStub: DrawingsFacade = <any>{
    selectedDrawing$: of(),
    allDrawings$: of([]),
  };

  const licenseFacadeStub: LicenseFacade = <any>{
    get featureFlagData$() {
      return EMPTY;
    },
    get featureProjectAttachments$() {
      return EMPTY;
    },
    get featureProjects$() {
      return EMPTY;
    },
    get featureDistributorManagement$() {
      return EMPTY;
    },
  };

  const hideSystemsServiceStub = <any>{
    checkHideSystems() {
      return of(false);
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        MenuEstimatesConfig,
        { provide: MenuDefinition, useFactory: () => menuDefinitionStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: EstimatesFacade, useFactory: () => estimateFacadeStub },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: HideSystemsService, useFactory: () => hideSystemsServiceStub },
      ],
    });
  });

  it('should create', inject([MenuEstimatesConfig], (service: MenuEstimatesConfig) => {
    expect(service).toBeTruthy();
  }));

  it('should not include the Systems link when featureScheduleItems$ is false and checkHideSystems() returns true', () => {
    const subject = new MenuEstimatesConfig(
      <any>{
        estimates() {
          const menuEstimates = new Menu();
          menuEstimates.text = 'leftNavigation.estimates';
          menuEstimates.link = '/estimates';
          menuEstimates.icon = 'icon-estimates.svg';
          menuEstimates.items = [];
          menuEstimates.id = 'menuEstimates';
          return menuEstimates;
        },
        estimatesHome() {},
        drawings() {
          const menuDrawing = new Menu();
          menuDrawing.text = 'leftNavigation.drawings';
          menuDrawing.link = '/drawings';
          menuDrawing.id = 'menuDrawings';
          menuDrawing.icon = 'icon-drawings.svg';
          menuDrawing.items = [];
          return menuDrawing;
        },
        systems() {
          const menuSystems = new Menu();
          menuSystems.text = 'leftNavigation.systems';
          menuSystems.link = '/systems';
          menuSystems.id = 'menuSystems';
          menuSystems.icon = 'icon-systems.svg';
          menuSystems.items = [];
          return menuSystems;
        },
        takeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/takeoff';
          menuTakeoff.id = 'menuTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        ticksheet() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/ticksheet';
          menuTakeoff.id = 'menuTicksheet';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        graphicalTakeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/graphical-takeoff';
          menuTakeoff.id = 'menuGraphicalTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        estimateTakeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/estimate-takeoff/search';
          menuTakeoff.id = 'menuEstimateTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        summary() {
          const menuSummary = new Menu();
          menuSummary.text = 'leftNavigation.summary';
          menuSummary.link = '/summary';
          menuSummary.id = 'menuSummary';
          menuSummary.icon = 'icon-summary.svg';
          menuSummary.items = [];
          return menuSummary;
        },
        myContent() {},
        sites() {},
        contacts() {},
        prelims() {},
        rentalEquipment() {},
        subContractors() {},
        finalPricing() {},
        oldCloseout() {
          const menuOldCloseOut = new Menu();
          menuOldCloseOut.text = 'leftNavigation.closeout';

          menuOldCloseOut.link = '/closeout';
          menuOldCloseOut.id = 'menuOldCloseout';
          menuOldCloseOut.icon = 'icon-closeout.svg';
          menuOldCloseOut.items = [];

          return menuOldCloseOut;
        },
        attachments() {
          const menuAttachments = new Menu();
          menuAttachments.text = 'leftNavigation.attachments';
          menuAttachments.link = '/attachments';
          menuAttachments.icon = 'icon-attachments.svg';
          menuAttachments.id = 'menuAttachments';
          menuAttachments.items = [];
          return menuAttachments;
        },
        separator() {
          const menuSeparator = new Menu();
          menuSeparator.isSeparator = true;
          return menuSeparator;
        },
      },
      <any>{ selectedEstimate$: of({ physicalDrawings: [] }), estimateSetupUrlForEstimate$: of(undefined) },
      <any>{ allDrawings$: of([]) },
      <any>{
        featureScheduleItems$: of(false),
        featureProjectAttachments$: of(false),
        featureProjects$: of(false),
        featureDistributorManagement$: of(false),
      },
      <any>{
        checkHideSystems() {
          return of(true);
        },
      }
    );

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(6);
  });

  it('should not include the Systems link when featureScheduleItems$ is false and checkHideSystems() returns true', () => {
    const subject = new MenuEstimatesConfig(
      <any>{
        estimates() {
          const menuEstimates = new Menu();
          menuEstimates.text = 'leftNavigation.estimates';
          menuEstimates.link = '/estimates';
          menuEstimates.icon = 'icon-estimates.svg';
          menuEstimates.items = [];
          menuEstimates.id = 'menuEstimates';
          return menuEstimates;
        },
        estimatesHome() {},
        drawings() {
          const menuDrawing = new Menu();
          menuDrawing.text = 'leftNavigation.drawings';
          menuDrawing.link = '/drawings';
          menuDrawing.id = 'menuDrawings';
          menuDrawing.icon = 'icon-drawings.svg';
          menuDrawing.items = [];
          return menuDrawing;
        },
        systems() {
          const menuSystems = new Menu();
          menuSystems.text = 'leftNavigation.systems';
          menuSystems.link = '/systems';
          menuSystems.id = 'menuSystems';
          menuSystems.icon = 'icon-systems.svg';
          menuSystems.items = [];
          return menuSystems;
        },
        takeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/takeoff';
          menuTakeoff.id = 'menuTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        ticksheet() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/ticksheet';
          menuTakeoff.id = 'menuTicksheet';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        graphicalTakeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/graphical-takeoff';
          menuTakeoff.id = 'menuGraphicalTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        estimateTakeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/estimate-takeoff/search';
          menuTakeoff.id = 'menuEstimateTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        summary() {
          const menuSummary = new Menu();
          menuSummary.text = 'leftNavigation.summary';
          menuSummary.link = '/summary';
          menuSummary.id = 'menuSummary';
          menuSummary.icon = 'icon-summary.svg';
          menuSummary.items = [];
          return menuSummary;
        },
        myContent() {},
        myDistributors() {},
        sites() {},
        contacts() {},
        prelims() {},
        rentalEquipment() {},
        subContractors() {},
        finalPricing() {},
        oldCloseout() {
          const menuOldCloseOut = new Menu();
          menuOldCloseOut.text = 'leftNavigation.closeout';

          menuOldCloseOut.link = '/closeout';
          menuOldCloseOut.id = 'menuOldCloseout';
          menuOldCloseOut.icon = 'icon-closeout.svg';
          menuOldCloseOut.items = [];

          return menuOldCloseOut;
        },
        attachments() {
          const menuAttachments = new Menu();
          menuAttachments.text = 'leftNavigation.attachments';
          menuAttachments.link = '/attachments';
          menuAttachments.icon = 'icon-attachments.svg';
          menuAttachments.id = 'menuAttachments';
          menuAttachments.items = [];
          return menuAttachments;
        },
        separator() {
          const menuSeparator = new Menu();
          menuSeparator.isSeparator = true;
          return menuSeparator;
        },
      },
      <any>{ selectedEstimate$: of({ physicalDrawings: [] }), estimateSetupUrlForEstimate$: of(undefined) },
      <any>{ allDrawings$: of([]) },
      <any>{
        featureScheduleItems$: of(false),
        featureProjectAttachments$: of(false),
        featureProjects$: of(false),
        featureDistributorManagement$: of(false),
      },
      <any>{
        checkHideSystems() {
          return of(true);
        },
      }
    );

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(6);
  });

  it('should show the estimate-closeout menu when featureScheduleItems$ is false and checkHideSystems() returns true and selectedEstimateVersion is 2', () => {
    const subject = new MenuEstimatesConfig(
      <any>{
        estimates() {
          const menuEstimates = new Menu();
          menuEstimates.text = 'leftNavigation.estimates';
          menuEstimates.link = '/estimates';
          menuEstimates.icon = 'icon-estimates.svg';
          menuEstimates.items = [];
          menuEstimates.id = 'menuEstimates';
          return menuEstimates;
        },
        estimatesHome() {},
        drawings() {
          const menuDrawing = new Menu();
          menuDrawing.text = 'leftNavigation.drawings';
          menuDrawing.link = '/drawings';
          menuDrawing.id = 'menuDrawings';
          menuDrawing.icon = 'icon-drawings.svg';
          menuDrawing.items = [];
          return menuDrawing;
        },
        systems() {
          const menuSystems = new Menu();
          menuSystems.text = 'leftNavigation.systems';
          menuSystems.link = '/systems';
          menuSystems.id = 'menuSystems';
          menuSystems.icon = 'icon-systems.svg';
          menuSystems.items = [];
          return menuSystems;
        },
        takeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/takeoff';
          menuTakeoff.id = 'menuTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        ticksheet() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/ticksheet';
          menuTakeoff.id = 'menuTicksheet';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        graphicalTakeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/graphical-takeoff';
          menuTakeoff.id = 'menuGraphicalTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        estimateTakeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/estimate-takeoff/search';
          menuTakeoff.id = 'menuEstimateTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        summary() {
          const menuSummary = new Menu();
          menuSummary.text = 'leftNavigation.summary';
          menuSummary.link = '/summary';
          menuSummary.id = 'menuSummary';
          menuSummary.icon = 'icon-summary.svg';
          menuSummary.items = [];
          return menuSummary;
        },
        myContent() {},
        sites() {},
        contacts() {},
        prelims() {},
        rentalEquipment() {},
        subContractors() {},
        finalPricing() {},
        labor() {},
        closeout() {
          const menuCloseOut = new Menu();
          menuCloseOut.text = 'leftNavigation.closeout';
          menuCloseOut.link = '/estimate-closeout';
          menuCloseOut.id = 'menuCloseout';
          menuCloseOut.icon = 'icon-closeout.svg';
          menuCloseOut.items = [];
          menuCloseOut.items.push(this.labor());
          menuCloseOut.items.push(this.rentalEquipment());
          menuCloseOut.items.push(this.prelims());
          menuCloseOut.items.push(this.subContractors());
          menuCloseOut.items.push(this.finalPricing());
          return menuCloseOut;
        },
        attachments() {
          const menuAttachments = new Menu();
          menuAttachments.text = 'leftNavigation.attachments';
          menuAttachments.link = '/attachments';
          menuAttachments.icon = 'icon-attachments.svg';
          menuAttachments.id = 'menuAttachments';
          menuAttachments.items = [];
          return menuAttachments;
        },
        separator() {
          const menuSeparator = new Menu();
          menuSeparator.isSeparator = true;
          return menuSeparator;
        },
      },
      <any>{ selectedEstimate$: of({ physicalDrawings: [], version: 2 }), estimateSetupUrlForEstimate$: of(undefined) },
      <any>{ allDrawings$: of([]) },
      <any>{
        featureScheduleItems$: of(false),
        featureProjectAttachments$: of(false),
        featureProjects$: of(false),
        featureDistributorManagement$: of(false),
      },
      <any>{
        checkHideSystems() {
          return of(true);
        },
      }
    );

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(6);

    let menuEstimateCloseout: Menu = undefined;
    emissions[0].menuTop.forEach((m: Menu) => {
      if (m.id === 'menuCloseout') {
        menuEstimateCloseout = m;
      }
    });

    expect(menuEstimateCloseout).toBeDefined();
    expect(menuEstimateCloseout.link).toEqual('/estimate-closeout');
    expect(menuEstimateCloseout.items.length).toEqual(5);
  });

  it('should show the old closeout when featureScheduleItems$ is false and checkHideSystems() returns true and selectedEstimateVersion is 1', () => {
    const subject = new MenuEstimatesConfig(
      <any>{
        estimates() {
          const menuEstimates = new Menu();
          menuEstimates.text = 'leftNavigation.estimates';
          menuEstimates.link = '/estimates';
          menuEstimates.icon = 'icon-estimates.svg';
          menuEstimates.items = [];
          menuEstimates.id = 'menuEstimates';
          return menuEstimates;
        },
        estimatesHome() {},
        drawings() {
          const menuDrawing = new Menu();
          menuDrawing.text = 'leftNavigation.drawings';
          menuDrawing.link = '/drawings';
          menuDrawing.id = 'menuDrawings';
          menuDrawing.icon = 'icon-drawings.svg';
          menuDrawing.items = [];
          return menuDrawing;
        },
        systems() {
          const menuSystems = new Menu();
          menuSystems.text = 'leftNavigation.systems';
          menuSystems.link = '/systems';
          menuSystems.id = 'menuSystems';
          menuSystems.icon = 'icon-systems.svg';
          menuSystems.items = [];
          return menuSystems;
        },
        takeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/takeoff';
          menuTakeoff.id = 'menuTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        ticksheet() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/ticksheet';
          menuTakeoff.id = 'menuTicksheet';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        graphicalTakeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/graphical-takeoff';
          menuTakeoff.id = 'menuGraphicalTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        estimateTakeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/estimate-takeoff/search';
          menuTakeoff.id = 'menuEstimateTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        summary() {
          const menuSummary = new Menu();
          menuSummary.text = 'leftNavigation.summary';
          menuSummary.link = '/summary';
          menuSummary.id = 'menuSummary';
          menuSummary.icon = 'icon-summary.svg';
          menuSummary.items = [];
          return menuSummary;
        },
        myContent() {},
        sites() {},
        contacts() {},
        prelims() {},
        rentalEquipment() {},
        subContractors() {},
        finalPricing() {},
        oldCloseout() {
          const menuOldCloseOut = new Menu();
          menuOldCloseOut.text = 'leftNavigation.closeout';

          menuOldCloseOut.link = '/closeout';
          menuOldCloseOut.id = 'menuOldCloseout';
          menuOldCloseOut.icon = 'icon-closeout.svg';
          menuOldCloseOut.items = [];

          return menuOldCloseOut;
        },
        attachments() {
          const menuAttachments = new Menu();
          menuAttachments.text = 'leftNavigation.attachments';
          menuAttachments.link = '/attachments';
          menuAttachments.icon = 'icon-attachments.svg';
          menuAttachments.id = 'menuAttachments';
          menuAttachments.items = [];
          return menuAttachments;
        },
        separator() {
          const menuSeparator = new Menu();
          menuSeparator.isSeparator = true;
          return menuSeparator;
        },
      },
      <any>{ selectedEstimate$: of({ physicalDrawings: [] }), estimateSetupUrlForEstimate$: of(undefined) },
      <any>{ allDrawings$: of([]) },
      <any>{
        featureScheduleItems$: of(false),
        featureProjectAttachments$: of(false),
        featureProjects$: of(false),
        featureDistributorManagement$: of(false),
      },
      <any>{
        checkHideSystems() {
          return of(true);
        },
      }
    );

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(6);

    let menuOldCloseout: Menu = undefined;
    emissions[0].menuTop.forEach((m: Menu) => {
      if (m.id === 'menuOldCloseout') {
        menuOldCloseout = m;
      }
    });

    expect(menuOldCloseout).toBeDefined();
    expect(menuOldCloseout.link).toEqual('/closeout');
  });

  it('should include the Systems link when featureScheduleItems$ is true', () => {
    const subject = new MenuEstimatesConfig(
      <any>{
        estimates() {
          const menuEstimates = new Menu();
          menuEstimates.text = 'leftNavigation.estimates';
          menuEstimates.link = '/estimates';
          menuEstimates.icon = 'icon-estimates.svg';
          menuEstimates.items = [];
          menuEstimates.id = 'menuEstimates';
          return menuEstimates;
        },
        estimatesHome() {},
        drawings() {
          const menuDrawing = new Menu();
          menuDrawing.text = 'leftNavigation.drawings';
          menuDrawing.link = '/drawings';
          menuDrawing.id = 'menuDrawings';
          menuDrawing.icon = 'icon-drawings.svg';
          menuDrawing.items = [];
          return menuDrawing;
        },
        systems() {
          const menuSystems = new Menu();
          menuSystems.text = 'leftNavigation.systems';
          menuSystems.link = '/systems';
          menuSystems.id = 'menuSystems';
          menuSystems.icon = 'icon-systems.svg';
          menuSystems.items = [];
          return menuSystems;
        },
        takeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/takeoff';
          menuTakeoff.id = 'menuTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        ticksheet() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/ticksheet';
          menuTakeoff.id = 'menuTicksheet';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        graphicalTakeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/graphical-takeoff';
          menuTakeoff.id = 'menuGraphicalTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        estimateTakeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/estimate-takeoff/search';
          menuTakeoff.id = 'menuEstimateTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        summary() {
          const menuSummary = new Menu();
          menuSummary.text = 'leftNavigation.summary';
          menuSummary.link = '/summary';
          menuSummary.id = 'menuSummary';
          menuSummary.icon = 'icon-summary.svg';
          menuSummary.items = [];
          return menuSummary;
        },
        myContent() {},
        sites() {},
        contacts() {},
        prelims() {},
        rentalEquipment() {},
        subContractors() {},
        finalPricing() {},
        closeout() {
          const menuCloseOut = new Menu();
          menuCloseOut.text = 'leftNavigation.closeout';
          menuCloseOut.link = '/closeout';
          menuCloseOut.id = 'menuCloseout';
          menuCloseOut.icon = 'icon-closeout.svg';
          menuCloseOut.items = [];
          return menuCloseOut;
        },
        attachments() {
          const menuAttachments = new Menu();
          menuAttachments.text = 'leftNavigation.attachments';
          menuAttachments.link = '/attachments';
          menuAttachments.icon = 'icon-attachments.svg';
          menuAttachments.id = 'menuAttachments';
          menuAttachments.items = [];
          return menuAttachments;
        },
        separator() {
          const menuSeparator = new Menu();
          menuSeparator.isSeparator = true;
          return menuSeparator;
        },
      },
      <any>{ selectedEstimate$: of({ physicalDrawings: [], version: 2 }), estimateSetupUrlForEstimate$: of(undefined) },
      <any>{ allDrawings$: of([{ isDigitalDrawing: true }]) },
      <any>{
        featureScheduleItems$: of(false),
        featureProjectAttachments$: of(false),
        featureProjects$: of(false),
        featureDistributorManagement$: of(false),
      },
      <any>{
        checkHideSystems() {
          return of(false);
        },
      }
    );

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });
    expect(emissions[0].menuTop.length).toEqual(7);
  });

  it('should include the GraphicalTakeoff link when estimate version is 2 and has digital drawing', () => {
    const subject = new MenuEstimatesConfig(
      <any>{
        estimates() {
          const menuEstimates = new Menu();
          menuEstimates.text = 'leftNavigation.estimates';
          menuEstimates.link = '/estimates';
          menuEstimates.icon = 'icon-estimates.svg';
          menuEstimates.items = [];
          menuEstimates.id = 'menuEstimates';
          return menuEstimates;
        },
        estimatesHome() {},
        drawings() {
          const menuDrawing = new Menu();
          menuDrawing.text = 'leftNavigation.drawings';
          menuDrawing.link = '/drawings';
          menuDrawing.id = 'menuDrawings';
          menuDrawing.icon = 'icon-drawings.svg';
          menuDrawing.items = [];
          return menuDrawing;
        },
        systems() {
          const menuSystems = new Menu();
          menuSystems.text = 'leftNavigation.systems';
          menuSystems.link = '/systems';
          menuSystems.id = 'menuSystems';
          menuSystems.icon = 'icon-systems.svg';
          menuSystems.items = [];
          return menuSystems;
        },
        takeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/takeoff';
          menuTakeoff.id = 'menuTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        ticksheet() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/ticksheet';
          menuTakeoff.id = 'menuTicksheet';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        graphicalTakeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/graphical-takeoff';
          menuTakeoff.id = 'menuGraphicalTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        estimateTakeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/estimate-takeoff/search';
          menuTakeoff.id = 'menuEstimateTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        summary() {
          const menuSummary = new Menu();
          menuSummary.text = 'leftNavigation.summary';
          menuSummary.link = '/summary';
          menuSummary.id = 'menuSummary';
          menuSummary.icon = 'icon-summary.svg';
          menuSummary.items = [];
          return menuSummary;
        },
        myContent() {},
        sites() {},
        contacts() {},
        prelims() {},
        rentalEquipment() {},
        subContractors() {},
        finalPricing() {},
        closeout() {
          const menuCloseOut = new Menu();
          menuCloseOut.text = 'leftNavigation.closeout';
          menuCloseOut.link = '/closeout';
          menuCloseOut.id = 'menuCloseout';
          menuCloseOut.icon = 'icon-closeout.svg';
          menuCloseOut.items = [];
          return menuCloseOut;
        },
        attachments() {
          const menuAttachments = new Menu();
          menuAttachments.text = 'leftNavigation.attachments';
          menuAttachments.link = '/attachments';
          menuAttachments.icon = 'icon-attachments.svg';
          menuAttachments.id = 'menuAttachments';
          menuAttachments.items = [];
          return menuAttachments;
        },
        separator() {
          const menuSeparator = new Menu();
          menuSeparator.isSeparator = true;
          return menuSeparator;
        },
      },
      <any>{ selectedEstimate$: of({ physicalDrawings: [], version: 2 }), estimateSetupUrlForEstimate$: of(undefined) },
      <any>{ allDrawings$: of([{ isDigitalDrawing: true }]) },
      <any>{
        featureScheduleItems$: of(false),
        featureProjectAttachments$: of(false),
        featureProjects$: of(false),
        featureDistributorManagement$: of(false),
      },
      <any>{
        checkHideSystems() {
          return of(false);
        },
      }
    );

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(7);
  });

  it('should include the EstimateTakeoff link when estimate version is 2 and no digital drawing', () => {
    const subject = new MenuEstimatesConfig(
      <any>{
        estimates() {
          const menuEstimates = new Menu();
          menuEstimates.text = 'leftNavigation.estimates';
          menuEstimates.link = '/estimates';
          menuEstimates.icon = 'icon-estimates.svg';
          menuEstimates.items = [];
          menuEstimates.id = 'menuEstimates';
          return menuEstimates;
        },
        estimatesHome() {},
        drawings() {
          const menuDrawing = new Menu();
          menuDrawing.text = 'leftNavigation.drawings';
          menuDrawing.link = '/drawings';
          menuDrawing.id = 'menuDrawings';
          menuDrawing.icon = 'icon-drawings.svg';
          menuDrawing.items = [];
          return menuDrawing;
        },
        systems() {
          const menuSystems = new Menu();
          menuSystems.text = 'leftNavigation.systems';
          menuSystems.link = '/systems';
          menuSystems.id = 'menuSystems';
          menuSystems.icon = 'icon-systems.svg';
          menuSystems.items = [];
          return menuSystems;
        },
        takeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/takeoff';
          menuTakeoff.id = 'menuTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        ticksheet() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/ticksheet';
          menuTakeoff.id = 'menuTicksheet';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        graphicalTakeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/graphical-takeoff';
          menuTakeoff.id = 'menuGraphicalTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        estimateTakeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/estimate-takeoff/search';
          menuTakeoff.id = 'menuEstimateTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        summary() {
          const menuSummary = new Menu();
          menuSummary.text = 'leftNavigation.summary';
          menuSummary.link = '/summary';
          menuSummary.id = 'menuSummary';
          menuSummary.icon = 'icon-summary.svg';
          menuSummary.items = [];
          return menuSummary;
        },
        myContent() {},
        sites() {},
        contacts() {},
        prelims() {},
        rentalEquipment() {},
        subContractors() {},
        finalPricing() {},
        closeout() {
          const menuCloseOut = new Menu();
          menuCloseOut.text = 'leftNavigation.closeout';
          menuCloseOut.link = '/closeout';
          menuCloseOut.id = 'menuCloseout';
          menuCloseOut.icon = 'icon-closeout.svg';
          menuCloseOut.items = [];
          return menuCloseOut;
        },
        attachments() {
          const menuAttachments = new Menu();
          menuAttachments.text = 'leftNavigation.attachments';
          menuAttachments.link = '/attachments';
          menuAttachments.icon = 'icon-attachments.svg';
          menuAttachments.id = 'menuAttachments';
          menuAttachments.items = [];
          return menuAttachments;
        },
        separator() {
          const menuSeparator = new Menu();
          menuSeparator.isSeparator = true;
          return menuSeparator;
        },
      },
      <any>{ selectedEstimate$: of({ physicalDrawings: [], version: 2 }), estimateSetupUrlForEstimate$: of(undefined) },
      <any>{ allDrawings$: of([{ isDigitalDrawing: false }]) },
      <any>{
        featureScheduleItems$: of(false),
        featureProjectAttachments$: of(false),
        featureProjects$: of(false),
        featureDistributorManagement$: of(false),
      },
      <any>{
        checkHideSystems() {
          return of(false);
        },
      }
    );

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(7);
  });

  it('should include the attachments link when featureProjectAttachments$ is true', () => {
    const subject = new MenuEstimatesConfig(
      <any>{
        estimates() {
          const menuEstimates = new Menu();
          menuEstimates.text = 'leftNavigation.estimates';
          menuEstimates.link = '/estimates';
          menuEstimates.icon = 'icon-estimates.svg';
          menuEstimates.items = [];
          menuEstimates.id = 'menuEstimates';
          return menuEstimates;
        },
        estimatesHome() {},
        drawings() {
          const menuDrawing = new Menu();
          menuDrawing.text = 'leftNavigation.drawings';
          menuDrawing.link = '/drawings';
          menuDrawing.id = 'menuDrawings';
          menuDrawing.icon = 'icon-drawings.svg';
          menuDrawing.items = [];
          return menuDrawing;
        },
        systems() {
          const menuSystems = new Menu();
          menuSystems.text = 'leftNavigation.systems';
          menuSystems.link = '/systems';
          menuSystems.id = 'menuSystems';
          menuSystems.icon = 'icon-systems.svg';
          menuSystems.items = [];
          return menuSystems;
        },
        takeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/takeoff';
          menuTakeoff.id = 'menuTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        ticksheet() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/ticksheet';
          menuTakeoff.id = 'menuTicksheet';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        graphicalTakeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/graphical-takeoff';
          menuTakeoff.id = 'menuGraphicalTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        estimateTakeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/estimate-takeoff/search';
          menuTakeoff.id = 'menuEstimateTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        summary() {
          const menuSummary = new Menu();
          menuSummary.text = 'leftNavigation.summary';
          menuSummary.link = '/summary';
          menuSummary.id = 'menuSummary';
          menuSummary.icon = 'icon-summary.svg';
          menuSummary.items = [];
          return menuSummary;
        },
        myContent() {},
        sites() {},
        contacts() {},
        prelims() {},
        rentalEquipment() {},
        subContractors() {},
        finalPricing() {},
        closeout() {
          const menuCloseOut = new Menu();
          menuCloseOut.text = 'leftNavigation.closeout';
          menuCloseOut.link = '/closeout';
          menuCloseOut.id = 'menuCloseout';
          menuCloseOut.icon = 'icon-closeout.svg';
          menuCloseOut.items = [];
          return menuCloseOut;
        },
        attachments() {
          const menuAttachments = new Menu();
          menuAttachments.text = 'leftNavigation.attachments';
          menuAttachments.link = '/attachments';
          menuAttachments.icon = 'icon-attachments.svg';
          menuAttachments.id = 'menuAttachments';
          menuAttachments.items = [];
          return menuAttachments;
        },
        separator() {
          const menuSeparator = new Menu();
          menuSeparator.isSeparator = true;
          return menuSeparator;
        },
      },
      <any>{ selectedEstimate$: of({ physicalDrawings: [], version: 2 }), estimateSetupUrlForEstimate$: of(undefined) },
      <any>{ allDrawings$: of([{ isDigitalDrawing: false }]) },
      <any>{
        featureScheduleItems$: of(false),
        featureProjectAttachments$: of(true),
        featureProjects$: of(false),
        featureDistributorManagement$: of(false),
      },
      <any>{
        checkHideSystems() {
          return of(false);
        },
      }
    );

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(8);
  });

  it('should include projects link when featureProject$ is true', () => {
    const subject = new MenuEstimatesConfig(
      <any>{
        estimates() {
          const menuEstimates = new Menu();
          menuEstimates.text = 'leftNavigation.estimates';
          menuEstimates.link = '/estimates';
          menuEstimates.icon = 'icon-estimates.svg';
          menuEstimates.items = [];
          menuEstimates.id = 'menuEstimates';
          return menuEstimates;
        },
        projects() {
          const menuProjects = new Menu();
          menuProjects.text = 'leftNavigation.projects';
          menuProjects.link = '/projects';
          menuProjects.icon = 'icon-project.svg';
          menuProjects.items = [];
          menuProjects.id = 'menuProjects';
          return menuProjects;
        },
        estimatesHome() {},
        drawings() {
          const menuDrawing = new Menu();
          menuDrawing.text = 'leftNavigation.drawings';
          menuDrawing.link = '/drawings';
          menuDrawing.id = 'menuDrawings';
          menuDrawing.icon = 'icon-drawings.svg';
          menuDrawing.items = [];
          return menuDrawing;
        },
        systems() {
          const menuSystems = new Menu();
          menuSystems.text = 'leftNavigation.systems';
          menuSystems.link = '/systems';
          menuSystems.id = 'menuSystems';
          menuSystems.icon = 'icon-systems.svg';
          menuSystems.items = [];
          return menuSystems;
        },
        takeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/takeoff';
          menuTakeoff.id = 'menuTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        ticksheet() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/ticksheet';
          menuTakeoff.id = 'menuTicksheet';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        graphicalTakeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/graphical-takeoff';
          menuTakeoff.id = 'menuGraphicalTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        estimateTakeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/estimate-takeoff/search';
          menuTakeoff.id = 'menuEstimateTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        summary() {
          const menuSummary = new Menu();
          menuSummary.text = 'leftNavigation.summary';
          menuSummary.link = '/summary';
          menuSummary.id = 'menuSummary';
          menuSummary.icon = 'icon-summary.svg';
          menuSummary.items = [];
          return menuSummary;
        },
        myContent() {},
        sites() {},
        contacts() {},
        prelims() {},
        rentalEquipment() {},
        subContractors() {},
        finalPricing() {},
        closeout() {
          const menuCloseOut = new Menu();
          menuCloseOut.text = 'leftNavigation.closeout';
          menuCloseOut.link = '/closeout';
          menuCloseOut.id = 'menuCloseout';
          menuCloseOut.icon = 'icon-closeout.svg';
          menuCloseOut.items = [];
          return menuCloseOut;
        },
        attachments() {
          const menuAttachments = new Menu();
          menuAttachments.text = 'leftNavigation.attachments';
          menuAttachments.link = '/attachments';
          menuAttachments.icon = 'icon-attachments.svg';
          menuAttachments.id = 'menuAttachments';
          menuAttachments.items = [];
          return menuAttachments;
        },
        separator() {
          const menuSeparator = new Menu();
          menuSeparator.isSeparator = true;
          return menuSeparator;
        },
      },
      <any>{ selectedEstimate$: of({ physicalDrawings: [], version: 2 }), estimateSetupUrlForEstimate$: of(undefined) },
      <any>{ allDrawings$: of([{ isDigitalDrawing: false }]) },
      <any>{
        featureScheduleItems$: of(false),
        featureProjects$: of(true),
        featureProjectAttachments$: of(false),
        featureDistributorManagement$: of(false),
      },
      <any>{
        checkHideSystems() {
          return of(false);
        },
      }
    );

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0].menuTop.length).toEqual(9);
    expect(emissions[0].menuTop[0].id).toEqual('menuProjects');
  });

  it('should include distributor management link when featureDistributorManagement$ is true', () => {
    const subject = new MenuEstimatesConfig(
      <any>{
        estimates() {
          const menuEstimates = new Menu();
          menuEstimates.text = 'leftNavigation.estimates';
          menuEstimates.link = '/estimates';
          menuEstimates.icon = 'icon-estimates.svg';
          menuEstimates.items = [];
          menuEstimates.id = 'menuEstimates';
          return menuEstimates;
        },
        projects() {
          const menuProjects = new Menu();
          menuProjects.text = 'leftNavigation.projects';
          menuProjects.link = '/projects';
          menuProjects.icon = 'icon-project.svg';
          menuProjects.items = [];
          menuProjects.id = 'menuProjects';
          return menuProjects;
        },
        estimatesHome() {},
        drawings() {
          const menuDrawing = new Menu();
          menuDrawing.text = 'leftNavigation.drawings';
          menuDrawing.link = '/drawings';
          menuDrawing.id = 'menuDrawings';
          menuDrawing.icon = 'icon-drawings.svg';
          menuDrawing.items = [];
          return menuDrawing;
        },
        systems() {
          const menuSystems = new Menu();
          menuSystems.text = 'leftNavigation.systems';
          menuSystems.link = '/systems';
          menuSystems.id = 'menuSystems';
          menuSystems.icon = 'icon-systems.svg';
          menuSystems.items = [];
          return menuSystems;
        },
        takeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/takeoff';
          menuTakeoff.id = 'menuTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        ticksheet() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/ticksheet';
          menuTakeoff.id = 'menuTicksheet';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        graphicalTakeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/graphical-takeoff';
          menuTakeoff.id = 'menuGraphicalTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        estimateTakeoff() {
          const menuTakeoff = new Menu();
          menuTakeoff.text = 'leftNavigation.takeoff';
          menuTakeoff.link = '/estimate-takeoff/search';
          menuTakeoff.id = 'menuEstimateTakeoff';
          menuTakeoff.icon = 'icon-takeoff.svg';
          menuTakeoff.items = [];
          return menuTakeoff;
        },
        summary() {
          const menuSummary = new Menu();
          menuSummary.text = 'leftNavigation.summary';
          menuSummary.link = '/summary';
          menuSummary.id = 'menuSummary';
          menuSummary.icon = 'icon-summary.svg';
          menuSummary.items = [];
          return menuSummary;
        },
        myContent() {},
        myDistributors() {
          const menuMyDistributors = new Menu();
          menuMyDistributors.link = '/mydistributors';
          menuMyDistributors.id = 'menuMyDistributors';
          menuMyDistributors.icon = 'icon-mydistributors.svg';
          menuMyDistributors.items = [];
          return menuMyDistributors;
        },
        sites() {},
        contacts() {},
        prelims() {},
        rentalEquipment() {},
        subContractors() {},
        finalPricing() {},
        closeout() {
          const menuCloseOut = new Menu();
          menuCloseOut.text = 'leftNavigation.closeout';
          menuCloseOut.link = '/closeout';
          menuCloseOut.id = 'menuCloseout';
          menuCloseOut.icon = 'icon-closeout.svg';
          menuCloseOut.items = [];
          return menuCloseOut;
        },
        attachments() {
          const menuAttachments = new Menu();
          menuAttachments.text = 'leftNavigation.attachments';
          menuAttachments.link = '/attachments';
          menuAttachments.icon = 'icon-attachments.svg';
          menuAttachments.id = 'menuAttachments';
          menuAttachments.items = [];
          return menuAttachments;
        },
        separator() {
          const menuSeparator = new Menu();
          menuSeparator.isSeparator = true;
          return menuSeparator;
        },
      },
      <any>{
        selectedEstimate$: of({ physicalDrawings: [], version: 2 }),
        estimateSetupUrlForEstimate$: of(undefined),
      },
      <any>{ allDrawings$: of([{ isDigitalDrawing: false }]) },
      <any>{
        featureScheduleItems$: of(false),
        featureProjects$: of(true),
        featureProjectAttachments$: of(false),
        featureDistributorManagement$: of(true),
      },
      <any>{
        checkHideSystems() {
          return of(false);
        },
      }
    );

    const emissions = [];
    subject.menuOptions$.subscribe((v) => {
      emissions.push(v);
    });

    //expect(emissions[0].menuBottom.length).toEqual(3);
    //expect(emissions[0].menuBottom[1].id).toEqual('menuMyDistributors');
  });
});
