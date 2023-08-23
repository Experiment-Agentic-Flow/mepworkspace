import { TestBed } from '@angular/core/testing';
import { Catalog, Discriminator, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AssembliesFacade } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { DrawingsDataAccessConfig, DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { EstimateLineItem, EstimateLineItemCreationConfig } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';
import { NotifyDetachedWindowService } from '@hcworkspace/shared/estimating/annotations/feature';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { GraphicalTakeoffStateService } from './graphical-takeoff-state.service';
import { AutoRenameFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';

describe('GraphicalTakeoffStateService', () => {
  const mockDrawingConfig = <any>{
    drawingsConvertURI: 'test-url',
  };

  let assembliesFacade: AssembliesFacade;

  beforeEach(() => {
    const estimatesFacadeStub = {
      currency$: of('USD'),
      selectedEstimateId$: of('id'),
    };

    const estimateTakeoffFacadeStub = {
      createLineItem(item) {},
      deleteLineItem(itemId: string) {},
      selectedLineItem$: of(),
      isLineItemCreated$: of(),
      isLineItemError$: of(),
      updateLineItemQuantity(itemId: string, quantity: number) {},
      isLineItemQuantityUpdated$: of(false),
      clearSelectedLineItem() {},
      buildLineItem() {},
      updateSelectedAssemblyQuantities() {},
      selectedEstimateIndustry$: EMPTY,
    };

    const annotationsFacade = {
      currentAnnotation$: of(),
      deleteAnnotationGroupByEstimateLineItemId(item) {},
      get flattenedAnnotations$() {
        return of({ objects: [{ id: '1234' }] });
      },
      get annotationGroups$() {
        return of({ objects: [{ id: '1234' }] });
      },
      persistAnnotation(item) {},
      updateAnnotationGroup(annotationGroup: any) {},
      isAnnotationGroupUpdated$: of(false),
      isAnnotationGroupError$: of(false),
      deleteAnnotationGroupById() {},
      cancelTakeoff() {},
      clearActiveCanvasCommand() {},
      createAnnotationGroup(payload: any) {},
    };

    const estimateLineItemService = {
      createEstimateLineItemFromCatalog(estimateLineItemCreationConfig: EstimateLineItemCreationConfig) {},
      deleteEstimateLineItems(lineItemIds, estimateLineItemId) {},
      reloadItems() {},
      updateEstimateItemsOnScaleChange(drawingId, scaleMultiplier) {},
      updateEstimateLineItemQuantity(itemId: string, quantity: number) {},
    };

    const licenseFacadeStub = <any>{
      featureFlagData$: of(),
      isNALicenseFlag: of(false),
      featureAutomaticFittings$: of(),
      license$: of(),
      get featureDeleteTakeoffSaga$() {
        return EMPTY;
      },
      get featureDevRefactorCustomTakeoff$() {
        return EMPTY;
      },
      get featureLinkUnlinkAnnotation$() {
        return of(false);
      },
      featureDevAutomaticFittingsPreview$: of(),
    };

    const wbsFacadeStub = <any>{
      customerWbsNodes$: of(),
    };

    const mepAuthenticateFacade = <any>{
      userId$: of(),
      username$: of(),
    };

    const applicationSettingsStub = <any>{
      applicationSettings$: of(),
    };

    const regionsIndustriesHelperMock = {
      checkIfSelectedRegionAndIndustriesAreSupported() {
        return false;
      },
    };

    const takeoffOrchestratorFacadeStub = <any>{
      isLinkedSuccessfully$: of(false),
      linkLineItemAnnotation() {},
      startDeleteTakeoff() {},
      createTakeoffHubConnection() {},
      disconnectTakeoffHub() {},
      get linkErrorInformation$() {
        return EMPTY;
      },
      get isDeleteTakeoffSuccessfully$() {
        return EMPTY;
      },
      get deleteErrorInformation$() {
        return EMPTY;
      },
    };

    const autoRenameFacadeStub = <any>{ isAutoRenameSnapshotPanelOpen$: EMPTY };

    const notifyDetachedWindowService = <any>{
      notifyActiveAnnotationsUpdated() {},
    };

    assembliesFacade = MockService(AssembliesFacade);
    spyOnAllFunctions(assembliesFacade);
    assembliesFacade.isRootFoldersLoaded$ = of(false);

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        GraphicalTakeoffStateService,
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
        { provide: DrawingsDataAccessConfig, useFactory: () => mockDrawingConfig },
        { provide: DrawingsFacade, useValue: {} },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
        { provide: EstimateLineItemService, useFactory: () => estimateLineItemService },
        { provide: EstimateTakeoffFacade, useFactory: () => estimateTakeoffFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => mepAuthenticateFacade },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsStub },
        { provide: RegionsIndustriesHelper, useFactory: () => MockService(RegionsIndustriesHelper, regionsIndustriesHelperMock) },
        { provide: TakeoffOrchestratorFacade, useFactory: () => takeoffOrchestratorFacadeStub },
        { provide: AutoRenameFacade, useFactory: () => autoRenameFacadeStub },
        { provide: NotifyDetachedWindowService, useValue: notifyDetachedWindowService },
        { provide: AssembliesFacade, useValue: assembliesFacade },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(GraphicalTakeoffStateService);
    expect(subject).toBeTruthy();
  });

  it('should call updateSelectedLineItemQuantity', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.updateSelectedLineItemQuantity = jasmine.createSpy('updateSelectedLineItemQuantity');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    service.updateSelectedLineItemQuantity(100);

    expect(estimateTakeoffFacade.updateSelectedLineItemQuantity).toHaveBeenCalledWith(100);
  });

  it('should cancel current takeoff', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    spyOn(annotationsFacade, 'cancelTakeoff');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    service.cancelCurrentTakeoff();

    expect(annotationsFacade.cancelTakeoff).toHaveBeenCalled();
  });

  it('should create annotation group', () => {
    const annotationsFacade = TestBed.inject(AnnotationsFacade);
    spyOn(annotationsFacade, 'createAnnotationGroup');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    service.createAnnotationGroup({ groupId: '1' });

    expect(annotationsFacade.createAnnotationGroup).toHaveBeenCalledWith({ groupId: '1' });
  });

  it('should clear selected line item', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    spyOn(estimateTakeoffFacade, 'clearSelectedLineItem');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    service.clearSelectedLineItem();

    expect(estimateTakeoffFacade.clearSelectedLineItem).toHaveBeenCalled();
  });

  it('updateSelectedAssemblyQuantities should call updateSelectedAssemblyQuantities from EstimateTakeoffFacade', () => {
    const estimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    spyOn(estimateTakeoffFacade, 'updateSelectedAssemblyQuantities');
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    service.updateSelectedAssemblyQuantities(6, 7);

    expect(estimateTakeoffFacade.updateSelectedAssemblyQuantities).toHaveBeenCalledWith(6, 7);
  });

  it('should call notifyDetachedWindowService.notifyActiveAnnotationsUpdated() to notify detached window', () => {
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    const notifyDetachedWindowService: NotifyDetachedWindowService = TestBed.inject(NotifyDetachedWindowService);
    spyOn(notifyDetachedWindowService, 'notifyActiveAnnotationsUpdated');

    service.notifyActiveAnnotationsUpdated();

    expect(notifyDetachedWindowService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
  });

  describe('isAssembliesTakeoffEnabled$', () => {
    [
      {
        featureFlag: true,
        isRootFoldersLoaded: false,
        region: Discriminator.US,
        estimateIndustry: DiscriminatorIndustry.Electrical,
        isNaLicenseFlag: true,
        assemblyHelperResult: true,
        expected: true,
      },
      {
        featureFlag: false,
        isRootFoldersLoaded: false,
        region: Discriminator.US,
        estimateIndustry: DiscriminatorIndustry.Electrical,
        isNaLicenseFlag: true,
        assemblyHelperResult: true,
        expected: true,
      },
      {
        featureFlag: true,
        isRootFoldersLoaded: false,
        region: Discriminator.US,
        estimateIndustry: DiscriminatorIndustry.Mechanical,
        isNaLicenseFlag: true,
        assemblyHelperResult: false,
        expected: false,
      },
      {
        featureFlag: false,
        isRootFoldersLoaded: false,
        region: Discriminator.US,
        estimateIndustry: DiscriminatorIndustry.Mechanical,
        isNaLicenseFlag: true,
        assemblyHelperResult: false,
        expected: false,
      },
      {
        featureFlag: true,
        isRootFoldersLoaded: false,
        region: Discriminator.CA,
        estimateIndustry: DiscriminatorIndustry.Electrical,
        isNaLicenseFlag: true,
        assemblyHelperResult: true,
        expected: true,
      },
      {
        featureFlag: false,
        isRootFoldersLoaded: false,
        region: Discriminator.CA,
        estimateIndustry: DiscriminatorIndustry.Electrical,
        isNaLicenseFlag: true,
        assemblyHelperResult: true,
        expected: true,
      },
      {
        featureFlag: true,
        isRootFoldersLoaded: false,
        region: Discriminator.CA,
        estimateIndustry: DiscriminatorIndustry.Mechanical,
        isNaLicenseFlag: true,
        assemblyHelperResult: false,
        expected: false,
      },
      {
        featureFlag: false,
        isRootFoldersLoaded: false,
        region: Discriminator.CA,
        estimateIndustry: DiscriminatorIndustry.Mechanical,
        isNaLicenseFlag: true,
        assemblyHelperResult: false,
        expected: false,
      },
      {
        featureFlag: true,
        isRootFoldersLoaded: false,
        region: Discriminator.UK,
        estimateIndustry: DiscriminatorIndustry.Electrical,
        isNaLicenseFlag: false,
        assemblyHelperResult: true,
        expected: false,
      },
      {
        featureFlag: false,
        isRootFoldersLoaded: false,
        region: Discriminator.UK,
        estimateIndustry: DiscriminatorIndustry.Electrical,
        isNaLicenseFlag: false,
        assemblyHelperResult: true,
        expected: false,
      },
      {
        featureFlag: true,
        isRootFoldersLoaded: false,
        region: Discriminator.UK,
        estimateIndustry: DiscriminatorIndustry.Mechanical,
        isNaLicenseFlag: false,
        assemblyHelperResult: true,
        expected: false,
      },
      {
        featureFlag: false,
        isRootFoldersLoaded: false,
        region: Discriminator.UK,
        estimateIndustry: DiscriminatorIndustry.Mechanical,
        isNaLicenseFlag: false,
        assemblyHelperResult: true,
        expected: false,
      },
      {
        featureFlag: true,
        isRootFoldersLoaded: true,
        region: Discriminator.US,
        estimateIndustry: DiscriminatorIndustry.Electrical,
        isNaLicenseFlag: true,
        assemblyHelperResult: true,
        expected: true,
      },
      {
        featureFlag: false,
        isRootFoldersLoaded: true,
        region: Discriminator.US,
        estimateIndustry: DiscriminatorIndustry.Electrical,
        isNaLicenseFlag: true,
        assemblyHelperResult: true,
        expected: true,
      },
      {
        featureFlag: true,
        isRootFoldersLoaded: true,
        region: Discriminator.US,
        estimateIndustry: DiscriminatorIndustry.Mechanical,
        isNaLicenseFlag: true,
        assemblyHelperResult: false,
        expected: false,
      },
      {
        featureFlag: false,
        isRootFoldersLoaded: true,
        region: Discriminator.US,
        estimateIndustry: DiscriminatorIndustry.Mechanical,
        isNaLicenseFlag: true,
        assemblyHelperResult: false,
        expected: false,
      },
      {
        featureFlag: true,
        isRootFoldersLoaded: true,
        region: Discriminator.CA,
        estimateIndustry: DiscriminatorIndustry.Electrical,
        isNaLicenseFlag: true,
        assemblyHelperResult: true,
        expected: true,
      },
      {
        featureFlag: false,
        isRootFoldersLoaded: true,
        region: Discriminator.CA,
        estimateIndustry: DiscriminatorIndustry.Electrical,
        isNaLicenseFlag: true,
        assemblyHelperResult: true,
        expected: true,
      },
      {
        featureFlag: true,
        isRootFoldersLoaded: true,
        region: Discriminator.CA,
        estimateIndustry: DiscriminatorIndustry.Mechanical,
        isNaLicenseFlag: true,
        assemblyHelperResult: false,
        expected: false,
      },
      {
        featureFlag: false,
        isRootFoldersLoaded: true,
        region: Discriminator.CA,
        estimateIndustry: DiscriminatorIndustry.Mechanical,
        isNaLicenseFlag: true,
        assemblyHelperResult: false,
        expected: false,
      },
      {
        featureFlag: true,
        isRootFoldersLoaded: true,
        region: Discriminator.UK,
        estimateIndustry: DiscriminatorIndustry.Electrical,
        isNaLicenseFlag: false,
        assemblyHelperResult: true,
        expected: true,
      },
      {
        featureFlag: false,
        isRootFoldersLoaded: true,
        region: Discriminator.UK,
        estimateIndustry: DiscriminatorIndustry.Electrical,
        isNaLicenseFlag: false,
        assemblyHelperResult: true,
        expected: false,
      },
      {
        featureFlag: true,
        isRootFoldersLoaded: true,
        region: Discriminator.UK,
        estimateIndustry: DiscriminatorIndustry.Mechanical,
        isNaLicenseFlag: false,
        assemblyHelperResult: true,
        expected: true,
      },
      {
        featureFlag: false,
        isRootFoldersLoaded: true,
        region: Discriminator.UK,
        estimateIndustry: DiscriminatorIndustry.Mechanical,
        isNaLicenseFlag: false,
        assemblyHelperResult: true,
        expected: false,
      },
    ].forEach((testCase) => {
      it(`should emit ${testCase.expected} based on
        TruEst_CraftTableAssemblyTakeoff ${testCase.featureFlag},
        load rooted folders is ${testCase.isRootFoldersLoaded},
        region ${testCase.region},
        estimate industry ${testCase.estimateIndustry}
        and isNaLicenseFlag ${testCase.isNaLicenseFlag}`, () => {
        const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
        const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
        const applicationSettings: ApplicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
        const regionsIndustriesHelper: RegionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);

        assembliesFacade.isRootFoldersLoaded$ = of(testCase.isRootFoldersLoaded);
        estimatesFacade.selectedEstimateIndustry$ = of(testCase.estimateIndustry);
        licenseFacade.featureFlagData$ = of({
          TruEst_CraftTableAssemblyTakeoff: testCase.featureFlag,
        } as FeatureToggleData);
        applicationSettings.applicationSettings$ = of({ region: testCase.region } as ApplicationSettings);
        licenseFacade.isNALicenseFlag$ = of(testCase.isNaLicenseFlag);
        spyOn(regionsIndustriesHelper, 'checkIfSelectedRegionAndIndustriesAreSupported').and.returnValue(
          testCase.assemblyHelperResult
        );

        const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
        const result = [];

        service.isAssembliesTakeoffEnabled$.subscribe((res) => result.push(res));

        expect(result[0]).toEqual(testCase.expected);
      });
    });
  });

  it('ngOnDestroy: should set alive to false ', () => {
    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    service.alive = true;

    service.ngOnDestroy();

    expect(service.alive).toEqual(false);
  });

  it('should set annotationGroups$ with the annotationGroups$ from AnnotationsFacade', () => {
    const annotationFacade: AnnotationsFacade = TestBed.inject(AnnotationsFacade);
    const expectedAnnotationGroups = [
      {
        id: 'test-group-id',
        estimateLineItemId: 'test-takeoff-id',
        annotations: [
          {
            id: 'annotation-1',
            multiDrawingLink: {
              linkGroupId: 'PENDING',
            },
          },
        ],
      } as AnnotationGroup,
    ];
    spyOnProperty(annotationFacade, 'annotationGroups$').and.returnValue(of(expectedAnnotationGroups));

    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    const result = [];
    service.annotationGroups$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expectedAnnotationGroups);
  });

  [true, false].forEach((value) =>
    it('should set isAutoFittingsToggled$ with the isAutoFittingsToggled$ from estimateTakeoffFacade', () => {
      const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
      estimateTakeoffFacade.isAutoFittingsToggled$ = of(value);

      const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
      const result = [];
      service.isAutoFittingsToggled$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(value);
    })
  );

  it('should set selectedLineItem$ with the selectedLineItem$ from EstimateTakeoffFacade', () => {
    const estimateLineItem = {
      catalog: Catalog.Custom,
      estimateId: 'estimateId',
      id: 'id',
    };
    const estimateTakeoffFacade: EstimateTakeoffFacade = TestBed.inject(EstimateTakeoffFacade);
    estimateTakeoffFacade.selectedLineItem$ = of(estimateLineItem as EstimateLineItem);

    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    const result = [];
    service.selectedLineItem$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(estimateLineItem);
  });

  it('should set userId$ with the userId$ from EstimateTakeoffFacade', () => {
    const userId = 'userId1';

    const mepAuthenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.userId$ = of(userId);

    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    const result = [];
    service.userId$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(userId);
  });

  it('should set username$ with the username$ from MepAuthenticateFacade', () => {
    const username = 'test user';

    const mepAuthenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.userName$ = of(username);

    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    const result = [];
    service.userName$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual('test user');
  });

  it('should return featureHvacIndustry$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureHvacIndustry$ = of(true);

    const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    const emit = [];
    subject.hvacIndustryEnabled$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
  });

  [true, false].forEach((testcase) => {
    it('should set featureDevBreadcrumbs$', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureFlagData$ = of({ TruEst_DEV_Breadcrumbs: testcase } as FeatureToggleData);
      const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

      const emit = [];
      subject.featureDevBreadcrumbs$.subscribe((result) => emit.push(result));

      expect(emit[0]).toEqual(testcase);
    });
  });

  [true, false].forEach((testcase) => {
    it('should set isDeleteTakeoffSagaEnabled$', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureDeleteTakeoffSaga$').and.returnValue(of(testcase));
      const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

      const emit = [];
      subject.isDeleteTakeoffSagaEnabled$.subscribe((result) => emit.push(result));

      expect(emit[0]).toEqual(testcase);
    });
  });

  it('should call startDeleteTakeoff on the TakeoffOrchestratorFacade', () => {
    const takeoffOrchestratorFacade: TakeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
    spyOn(takeoffOrchestratorFacade, 'startDeleteTakeoff');
    const deleteInformation = {
      estimateLineItemId: 'eliId1',
      estimateId: 'estId1',
      annotationGroupId: 'annotationGroupId1',
    };

    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    service.startDeleteTakeoff(deleteInformation);

    expect(takeoffOrchestratorFacade.startDeleteTakeoff).toHaveBeenCalledWith(deleteInformation);
  });

  it('should call createTakeoffHubConnection on the TakeoffOrchestratorFacade', () => {
    const takeoffOrchestratorFacade: TakeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
    spyOn(takeoffOrchestratorFacade, 'createTakeoffHubConnection');
    const estimateId = 'estId1';
    const userId = 'uId1';

    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    service.createTakeoffHubConnection(estimateId, userId);

    expect(takeoffOrchestratorFacade.createTakeoffHubConnection).toHaveBeenCalledWith(estimateId, userId);
  });

  it('should call disconnectTakeoffHub on the TakeoffOrchestratorFacade', () => {
    const takeoffOrchestratorFacade: TakeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
    spyOn(takeoffOrchestratorFacade, 'disconnectTakeoffHub');
    const estimateId = 'estId1';
    const userId = 'uId1';

    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    service.disconnectTakeoffHub(estimateId, userId);

    expect(takeoffOrchestratorFacade.disconnectTakeoffHub).toHaveBeenCalledWith(estimateId, userId);
  });

  [true, false].forEach((testcase) => {
    it('should set featureDevRefactorCustomTakeoff$', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureDevRefactorCustomTakeoff$').and.returnValue(of(testcase));
      const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

      const emit = [];
      subject.featureDevRefactorCustomTakeoff$.subscribe((result) => emit.push(result));

      expect(emit[0]).toEqual(testcase);
    });
  });

  [true, false].forEach((testcase) => {
    it('should set isLinkedSuccessfully$', () => {
      const takeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
      takeoffOrchestratorFacade.isLinkedSuccessfully$ = of(testcase);
      const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

      const emit = [];
      subject.isLinkedSuccessfully$.subscribe((result) => emit.push(result));

      expect(emit[0]).toEqual(testcase);
    });
  });

  [true, false].forEach((testcase) => {
    it('should set featureLinkUnlinkAnnotation$', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureLinkUnlinkAnnotation$').and.returnValue(of(testcase));

      const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

      const emit = [];
      subject.featureLinkUnlinkAnnotation$.subscribe((result) => emit.push(result));

      expect(emit[0]).toEqual(testcase);
    });
  });

  it('should call linkLineItemAnnotation on the TakeoffOrchestratorFacade', () => {
    const takeoffOrchestratorFacade: TakeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
    spyOn(takeoffOrchestratorFacade, 'linkLineItemAnnotation');
    const linkInformation = {
      estimateLineItemId: 'eliId1',
      estimateId: 'estId1',
      annotationGroupId: 'annotationGroupId1',
      count: 3,
      length: 0,
    };

    const service: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);
    service.linkLineItemAnnotation(linkInformation);

    expect(takeoffOrchestratorFacade.linkLineItemAnnotation).toHaveBeenCalledWith(linkInformation);
  });

  it('should set linkErrorInformation$', () => {
    const linkErrorInformation = { errorMessage: 'Error message' };
    const takeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
    spyOnProperty(takeoffOrchestratorFacade, 'linkErrorInformation$').and.returnValue(of(linkErrorInformation));
    const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    const emit = [];
    subject.linkErrorInformation$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(linkErrorInformation);
  });

  [true, false].forEach((testcase) => {
    it('should set isDeleteTakeoffSuccessfully$', () => {
      const takeoffOrchestratorFacade: TakeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
      spyOnProperty(takeoffOrchestratorFacade, 'isDeleteTakeoffSuccessfully$').and.returnValue(of(testcase));
      const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

      const emit = [];
      subject.isDeleteTakeoffSuccessfully$.subscribe((result) => emit.push(result));

      expect(emit[0]).toEqual(testcase);
    });
  });

  it('should set deleteErrorInformation$', () => {
    const deleteErrorInformation = { errorMessage: 'error on delete' };
    const takeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
    spyOnProperty(takeoffOrchestratorFacade, 'deleteErrorInformation$').and.returnValue(of(deleteErrorInformation));
    const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

    const emit = [];
    subject.deleteErrorInformation$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(deleteErrorInformation);
  });

  [true, false].forEach((testcase) => {
    it('should set featureRefactorFavoriteTakeoff$', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureFlagData$ = of({ TruEst_RefactorFavoriteTakeoff: testcase } as FeatureToggleData);

      const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

      const emit = [];
      subject.featureRefactorFavoriteTakeoff$.subscribe((result) => emit.push(result));

      expect(emit[0]).toEqual(testcase);
    });
  });

  [true, false].forEach((testcase) => {
    it('should set isAutoRenameSnapshotPanelOpen$', () => {
      const autoRenameFacade = TestBed.inject(AutoRenameFacade);
      autoRenameFacade.isAutoRenameSnapshotPanelOpen$ = of(testcase);

      const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

      const emit = [];
      subject.isAutoRenameSnapshotPanelOpen$.subscribe((result) => emit.push(result));

      expect(emit[0]).toEqual(testcase);
    });
  });

  [true, false].forEach((testcase) => {
    it('should set featureDevAutomaticFittingsPreview$', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDevAutomaticFittingsPreview$ = of(testcase);

      const subject: GraphicalTakeoffStateService = TestBed.inject(GraphicalTakeoffStateService);

      const emit = [];
      subject.featureDevAutomaticFittingsPreview$.subscribe((result) => emit.push(result));

      expect(emit[0]).toEqual(testcase);
    });
  });
});
