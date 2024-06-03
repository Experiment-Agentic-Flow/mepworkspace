import { TestBed } from '@angular/core/testing';
import {
  Catalog,
  ContentProvider,
  Discriminator,
  DiscriminatorIndustry,
  Region,
} from '@hcworkspace/data-models/estimate-models';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { SplitPrimaryDrawingFacade } from '@hcworkspace/hcui/split-primary-drawing/data-access';
import { WbsFacade, WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { FavoriteListsSearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/feature';
import { ItemLibrarySearchConfigFactory } from '@hcworkspace/shared/estimating/content-provider/item-library/feature';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { GraphicalTakeoffFacade } from '@hcworkspace/takeoff/graphical/data-access';
import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { EstimateTakeoffStateService } from './estimate-takeoff-state.service';

describe('EstimateTakeoffStateService', () => {
  let splitPrimaryDrawingFacade: SplitPrimaryDrawingFacade;
  let annotationsFacadeStub: AnnotationsFacade;
  let graphicalTakeoffFacade: GraphicalTakeoffFacade;

  beforeEach(() => {
    const contentProviderFactoryStub = <any>{
      get takeoffAssemblyFavoritesContentProviders$() {
        return EMPTY;
      },
      get assembliesContentProviders$() {
        return EMPTY;
      },
      get libraryContentProviders$() {
        return EMPTY;
      },
      get contentProviders$() {
        return EMPTY;
      },
      get featureDevTopazDiscoveryNAMech$() {
        return EMPTY;
      }
    };
    const drawingFacadeStub = <any>{
      get selectedDrawing$() {
        return EMPTY;
      },
    };
    const licenseFacadeStub = <any>{
      get featureProFixedWBS$() {
        return of(false);
      },
      get isNALicenseFlag$() {
        return of(false);
      },
      get isUkLicenseFlag$() {
        return of(false);
      },
      featureEstimateLevelWBS$: EMPTY,
      featureFlagData$: EMPTY,
      featureDevFavouritesNewUX$: EMPTY,
      featureSplitPrimaryDrawing$: EMPTY,
    };
    const estimatesFacadeStub = <any>{
      get selectedEstimateRegion$() {
        return EMPTY;
      },
      get selectedEstimateIndustry$() {
        return EMPTY;
      },
      get wbsTreeList$() {
        return EMPTY;
      },
      get currency$() {
        return EMPTY;
      },
      get selectedEstimate$() {
        return EMPTY;
      },
      toggleAttachmentsSlider() { },
    };
    const mepAuthenticateFacadeStub = <any>{
      get userId$() {
        return EMPTY;
      },
      get userName$() {
        return EMPTY;
      },
    };

    annotationsFacadeStub = MockService(AnnotationsFacade);
    annotationsFacadeStub.currentAnnotation$ = EMPTY;
    annotationsFacadeStub.isAnnotationGroupUpdated$ = of(false);
    annotationsFacadeStub.currentAnnotationLinkedQty$ = EMPTY;

    const contentViewTypeServiceStub = <any>{};
    const wbsFacadeStub = <any>{
      get customerForestId$() {
        return EMPTY;
      },
      get nodesLoaded$() {
        return EMPTY;
      },
      get wbsNodes$() {
        return EMPTY;
      },
      get allWbsReferenceData$() {
        return EMPTY;
      },
      getWbsReferenceData() { },
      loadNodes() { },
      getTreeIdColors() { },
    };

    const takeoffOrchestratorFacadeStub = <any>{
      get isUnlinkedSuccessfully$() {
        return EMPTY;
      },
      createLineItemsAnnotations() { },
      unlinkLineItemAnnotation() { },
      get isDeleteTakeoffSuccessfully$() {
        return EMPTY;
      },
      startDeleteTakeoff() { },
      get linkSuccessResult$() {
        return EMPTY;
      },
      createTakeoffHubConnection() { },
      disconnectTakeoffHub() { },
      get unlinkErrorInformation$() {
        return EMPTY;
      },
      get deleteErrorInformation$() {
        return EMPTY;
      },
      showLinkLineItemSnackbar() { },
      get updateScaleInformation$() {
        return EMPTY;
      },
      deleteLineItem() { },
    };

    const projectsFacadeStub = <any>{
      get selectedProject$() {
        return EMPTY;
      },
    };

    graphicalTakeoffFacade = MockService(GraphicalTakeoffFacade);
    spyOnAllFunctions(graphicalTakeoffFacade);

    const applicationSettingsStub = <any>{
      applicationSettings$: of({}),
    };

    const regionsIndustriesHelperMock = {
      checkIfSelectedRegionAndIndustriesAreSupported() {
        return false;
      },
    };

    splitPrimaryDrawingFacade = MockService(SplitPrimaryDrawingFacade);
    spyOnAllFunctions(splitPrimaryDrawingFacade);
    splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ = of(false);

    TestBed.configureTestingModule({
      providers: [
        EstimateTakeoffStateService,
        {
          provide: ContentProviderFactory,
          useFactory: () => contentProviderFactoryStub,
        },
        {
          provide: LicenseFacade,
          useFactory: () => licenseFacadeStub,
        },
        {
          provide: DrawingsFacade,
          useFactory: () => drawingFacadeStub,
        },
        {
          provide: HcuiEstimatesFacade,
          useFactory: () => estimatesFacadeStub,
        },
        {
          provide: MepAuthenticateFacade,
          useFactory: () => mepAuthenticateFacadeStub,
        },
        {
          provide: ContentViewTypeService,
          useFactory: () => contentViewTypeServiceStub,
        },
        {
          provide: WbsFacade,
          useFactory: () => wbsFacadeStub,
        },
        {
          provide: AnnotationsFacade,
          useFactory: () => annotationsFacadeStub,
        },
        {
          provide: TakeoffOrchestratorFacade,
          useFactory: () => takeoffOrchestratorFacadeStub,
        },
        {
          provide: ProjectsFacade,
          useFactory: () => projectsFacadeStub,
        },
        {
          provide: GraphicalTakeoffFacade,
          useValue: graphicalTakeoffFacade,
        },
        {
          provide: ApplicationSettingsFacade,
          useFactory: () => applicationSettingsStub,
        },
        {
          provide: RegionsIndustriesHelper,
          useFactory: () => MockService(RegionsIndustriesHelper, regionsIndustriesHelperMock),
        },
        { provide: FavoriteListsSearchConfigFactory, useFactory: () => MockService(FavoriteListsSearchConfigFactory) },
        { provide: SplitPrimaryDrawingFacade, useValue: splitPrimaryDrawingFacade },
        { provide: ItemLibrarySearchConfigFactory, useFactory: () => MockService(ItemLibrarySearchConfigFactory) },
      ],
    });
  });

  describe('estimateReferenceTrees$', () => {
    it('should set estimateReferenceTrees$ with the object returned from wbsTreeList selector and allReferenceData', () => {
      const wbsTrees = <WorkBreakdownTree[]>[
        { id: 'treeId 1', name: 'WorkBreakdown', color: 'red' },
        { id: 'treeId 2', name: 'WorkBreakdown2', color: 'blue' },
      ];

      const estimateFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimateFacade, 'wbsTreeList$').and.returnValue(of(wbsTrees));

      const expectedWbsReferenceData = <WbsReferenceData[]>[
        { treeId: 'treeId 1', treeName: 'WorkBreakdown', forestId: 'forestId' },
        { treeId: 'treeId 2', treeName: 'WorkBreakdown 2', forestId: 'forestId' },
      ];

      const wbsReferenceData = [
        ...expectedWbsReferenceData,
        { treeId: 'treeId 3', treeName: 'WorkBreakdown 3', forestId: 'forestId' },
      ];

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      spyOnProperty(wbsFacade, 'allWbsReferenceData$').and.returnValue(of(wbsReferenceData as WbsReferenceData[]));

      const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
      const result = [];
      service.estimateReferenceTrees$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(expectedWbsReferenceData);
    });
  });

  describe('contentProviderConfigs$', () => {
    it('should set contentProviderConfigs$ with providers configurations from ContentProviderFactory when New Item Library flag is disabled', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureItemLibraryNew$ = of(false);
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'selectedEstimate$').and.returnValue(
        of(<any>{ region: 'NA' as Region })
      );
      const contentProviderFactory: ContentProviderFactory = TestBed.inject(ContentProviderFactory);
      spyOnProperty(contentProviderFactory, 'contentProviders$').and.returnValue(
        of(<ContentProvider[]>[
          {
            providerKey: 'ItemLibrary',
            contentSearchConfig: <any>{ providerName: 'ItemLibrary' },
          },
        ])
      );

      const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
      const result = [];
      service.contentProviderConfigs$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual([{ providerName: 'ItemLibrary' }]);
    });

    it('should set contentProviderConfigs$ with providers configurations from ContentProviderFactory and configuration for Item Library provider from ItemLibrarySearchConfigFactory when New Item Library flag is enabled', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureItemLibraryNew$ = of(true);
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'selectedEstimate$').and.returnValue(
        of(<any>{ region: 'NA' as Region })
      );
      const contentProviderFactory: ContentProviderFactory = TestBed.inject(ContentProviderFactory);
      spyOnProperty(contentProviderFactory, 'contentProviders$').and.returnValue(
        of(<ContentProvider[]>[
          {
            providerKey: 'TopazComponent',
            contentSearchConfig: <any>{ providerName: 'TopazComponent' },
          },
        ])
      );

      const itemLibrarySearchConfigFactory = TestBed.inject(ItemLibrarySearchConfigFactory);
      spyOn(itemLibrarySearchConfigFactory, 'getSearchConfig')
        .and.returnValue(
          of({
            providerName: 'ItemLibrary',
          } as ContentSearchProviderConfig)
        );

      const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
      const result = [];
      service.contentProviderConfigs$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual([{ providerName: 'TopazComponent' }, { providerName: 'ItemLibrary' }]);
    });

    it('should apply filter for providers configurations from ContentProviderFactory and ignore ItemLibrary, Assemblies and AssemblyLibrary when New Item Library flag is enabled', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureItemLibraryNew$ = of(true);
      const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(estimatesFacade, 'selectedEstimate$').and.returnValue(
        of(<Estimate>{ region: 'NA' as Region })
      );

      const contentProviderFactory: ContentProviderFactory = TestBed.inject(ContentProviderFactory);
      spyOnProperty(contentProviderFactory, 'contentProviders$').and.returnValue(
        of(<ContentProvider[]>[
          {
            providerKey: 'ItemLibrary',
            contentSearchConfig: <ContentSearchProviderConfig>{ providerName: 'ItemLibrary' },
          },
          {
            providerKey: 'Assemblies',
            contentSearchConfig: <ContentSearchProviderConfig>{ providerName: 'Assemblies' },
          },
          {
            providerKey: 'AssemblyLibrary',
            contentSearchConfig: <ContentSearchProviderConfig>{ providerName: 'AssemblyLibrary' },
          },
        ])
      );

      const itemLibrarySearchConfigFactory = TestBed.inject(ItemLibrarySearchConfigFactory);
      spyOn(itemLibrarySearchConfigFactory, 'getSearchConfig').and.returnValue(of());

      const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
      const result = [];
      service.contentProviderConfigs$.subscribe((res) => result.push(res));

      expect(result.length).toEqual(0);
    });
  });

  it('should set assemblyFavoritesContentProviders$ with the assemblyFavoritesContentProviders$ from ContentProviderFactory', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDevFavouritesNewUX$ = of(false);
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    spyOnProperty(estimatesFacade, 'selectedEstimate$').and.returnValue(
      of(<any>{ industry: DiscriminatorIndustry.Electrical })
    );
    const contentProviderFactory: ContentProviderFactory = TestBed.inject(ContentProviderFactory);
    spyOnProperty(contentProviderFactory, 'takeoffAssemblyFavoritesContentProviders$').and.returnValue(
      of(<ContentProvider[]>[
        {
          providerKey: 'noAssembliesFavorites',
          contentSearchConfig: <any>{ providerName: 'favorites' },
        },
      ])
    );

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.assemblyFavoritesContentProviderConfigs$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual([{ providerName: 'favorites' }]);
  });

  it('should set assemblyFavoritesContentProviders$ with the assemblyFavoritesContentProviders$ from ContentProviderFactory', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDevFavouritesNewUX$ = of(true);
    const estimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    spyOnProperty(estimatesFacade, 'selectedEstimate$').and.returnValue(of(<any>{ region: 'NA' as Region }));
    const favoriteListsSearchConfigFactory = TestBed.inject(FavoriteListsSearchConfigFactory);
    spyOn(favoriteListsSearchConfigFactory, 'getSearchConfig')
      .withArgs(
        'NA' as Region,
        Object.values(Catalog).filter((value) => value !== Catalog.Assemblies && value !== Catalog.AssemblyLibrary)
      )
      .and.returnValue(
        of({
          providerName: 'favorites',
        } as ContentSearchProviderConfig)
      );

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.assemblyFavoritesContentProviderConfigs$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual([{ providerName: 'favorites' }]);
  });

  it('should set libraryContentProviders$ with the libraryContentProviders$ from ContentProviderFactory', () => {
    const contentProviderFactory: ContentProviderFactory = TestBed.inject(ContentProviderFactory);
    const expectedLibraryContentProvider = <ContentProvider[]>[
      {
        providerKey: 'library',
        contentSearchConfig: <any>{ providerName: 'library' },
      },
    ];
    spyOnProperty(contentProviderFactory, 'libraryContentProviders$').and.returnValue(
      of(expectedLibraryContentProvider)
    );

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.libraryContentProviders$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expectedLibraryContentProvider);
  });

  it('should set customerForest$ with the customerForestId$ from WbsFacade', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const expectedCustomerForest = 'testForest';
    spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of(expectedCustomerForest as string));

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.customerForest$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expectedCustomerForest);
  });

  it('should set nodesLoaded$ with the nodesLoaded$ from WbsFacade', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const expected = true;
    spyOnProperty(wbsFacade, 'nodesLoaded$').and.returnValue(of(expected as boolean));

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.nodesLoaded$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expected);
  });

  it('should set wbsNodes$ with the wbsNodes$ from WbsFacade', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const expected = <any>[{ id: '1234' }];
    spyOnProperty(wbsFacade, 'wbsNodes$').and.returnValue(of(expected));

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.wbsNodes$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expected);
  });

  it('should set userId$ with the userId$ from MepAuthenticateFacade', () => {
    const mepAuthenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const expected = 'user-id-1';
    spyOnProperty(mepAuthenticateFacade, 'userId$').and.returnValue(of(expected));

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.userId$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expected);
  });

  it('should set currencySymbol$ with the currency from HcuiEstimatesFacade', () => {
    const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    const expected: Currency = Currency.USD;
    spyOnProperty(estimatesFacade, 'currency$').and.returnValue(of(expected));

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    service.alive = true;
    const result = [];
    service.currencySymbol$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual('$');
  });

  it('loadNodes() should call WbsFacade loadNodes', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const loadNodesSpy = spyOn(wbsFacade, 'loadNodes');

    const treesInformation = <any>{
      forestId: 'forestId',
      treeId: 'treeId',
      deletedNodes: false,
    };

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    service.loadNodes(treesInformation);

    expect(loadNodesSpy).toHaveBeenCalledWith(treesInformation);
  });

  it('should return isAttachmentsSliderOpened$ from HcuiEstimatesFacade', () => {
    const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    estimatesFacade.isAttachmentsSliderOpened$ = of(true);

    const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

    const emit = [];
    subject.isAttachmentsSliderOpened$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
  });

  it('should call toggleAttachmentsSlider on the HcuiEstimatesFacade', () => {
    const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    spyOn(estimatesFacade, 'toggleAttachmentsSlider');

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    service.toggleAttachmentsSlider(true);

    expect(estimatesFacade.toggleAttachmentsSlider).toHaveBeenCalledWith(true);
  });

  it('should return isDuplicateRowAuditTrailEnabled$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDuplicateRowAuditTrail$ = of(true);

    const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

    const emit = [];
    subject.isDuplicateRowAuditTrailEnabled$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
  });

  [true, false].forEach((testcase) => {
    it('should set featureDevEditAssemblyAfterTO$', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureFlagData$ = of({ TruEst_DEV_EditAssemblyAfterTO: testcase } as FeatureToggleData);

      const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

      const emit = [];
      subject.featureDevEditAssemblyAfterTO$.subscribe((result) => emit.push(result));

      expect(emit[0]).toEqual(testcase);
    });
  });
  it('should return featureHvacIndustry$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureHvacIndustry$ = of(true);

    const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

    const emit = [];
    subject.hvacIndustryEnabled$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
  });

  it('should set selectedDrawing$ with the selectedDrawing$ from DrawingsFacade', () => {
    const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    const expected: Drawing = <any>{
      id: 'id',
      createdDate: 'createdDate',
      drawingStatus: 'drawingStatus',
      estimateId: 'estimateId',
      imagePath: '',
      isConverting: false,
      isDigitalDrawing: false,
      isNoDrawing: true,
      name: 'name',
      order: 0,
      originalFileName: 'originalFileName',
      pageNumber: 0,
      rotation: 0,
      scale: null,
      scaleId: 'scaleId',
      thumbnailPath: 'thumbnailPath',
      userId: 'userId',
      status: 1,
    };
    spyOnProperty(drawingsFacade, 'selectedDrawing$').and.returnValue(of(expected));

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.selectedDrawing$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expected);
  });

  it('ngOnDestroy: should set alive to false ', () => {
    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    service.alive = true;

    service.ngOnDestroy();

    expect(service.alive).toEqual(false);
  });

  it('estimateWbsTrees$ should return the estimate workBreakdown tree list from HcuiEstimatesFacade', () => {
    const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    const wbsTreeList: WorkBreakdownTree[] = [
      <WorkBreakdownTree>{
        id: '1232-1312-3123-4587',
        name: 'Work Breakdown',
      },
    ];
    spyOnProperty(estimatesFacade, 'wbsTreeList$').and.returnValue(of(wbsTreeList));

    const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

    let treesResult = [];
    subject.estimateWbsTrees$.subscribe((result) => (treesResult = result));

    expect(treesResult).toBeDefined();
    expect(treesResult.length).toEqual(wbsTreeList.length);
    expect(treesResult).toEqual(wbsTreeList);
  });

  it('should return selectedEstimate$ from HcuiEstimatesFacade', () => {
    const estimate: Estimate = <any>{
      id: 'id',
      industry: DiscriminatorIndustry.Electrical,
      name: 'name',
      region: 'CA',
    };
    const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
    spyOnProperty(estimatesFacade, 'selectedEstimate$').and.returnValue(of(estimate));

    const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

    const emit = [];
    subject.selectedEstimate$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(estimate);
  });

  it('getWorkBreakdownTreeIdColors() should call WbsFacade getTreeIdColors', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const getTreeIdColorsSpy = spyOn(wbsFacade, 'getTreeIdColors');
    const treeIds = ['treeId1', 'treeId2'];

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    service.getWorkBreakdownTreeIdColors(treeIds);

    expect(getTreeIdColorsSpy).toHaveBeenCalledWith(treeIds);
  });

  describe('isAssembliesTakeoffEnabled$', () => {
    [
      {
        isRootFoldersLoaded: false,
        region: Discriminator.US,
        estimateIndustry: DiscriminatorIndustry.Electrical,
        isNaLicenseFlag: true,
        isUkLicenseFlag: false,
        assemblyHelperResult: true,
        expected: true,
      },
      {
        isRootFoldersLoaded: false,
        region: Discriminator.US,
        estimateIndustry: DiscriminatorIndustry.Electrical,
        isNaLicenseFlag: true,
        isUkLicenseFlag: false,
        assemblyHelperResult: true,
        expected: true,
      },
      {
        isRootFoldersLoaded: false,
        region: Discriminator.US,
        estimateIndustry: DiscriminatorIndustry.Mechanical,
        isNaLicenseFlag: true,
        isUkLicenseFlag: false,
        assemblyHelperResult: false,
        expected: false,
      },
      {
        isRootFoldersLoaded: false,
        region: Discriminator.US,
        estimateIndustry: DiscriminatorIndustry.Mechanical,
        isNaLicenseFlag: true,
        isUkLicenseFlag: false,
        assemblyHelperResult: false,
        expected: false,
      },
      {
        isRootFoldersLoaded: false,
        region: Discriminator.CA,
        estimateIndustry: DiscriminatorIndustry.Electrical,
        isNaLicenseFlag: true,
        isUkLicenseFlag: false,
        assemblyHelperResult: true,
        expected: true,
      },
      {
        isRootFoldersLoaded: false,
        region: Discriminator.CA,
        estimateIndustry: DiscriminatorIndustry.Electrical,
        isNaLicenseFlag: true,
        isUkLicenseFlag: false,
        assemblyHelperResult: true,
        expected: true,
      },
      {
        isRootFoldersLoaded: false,
        region: Discriminator.CA,
        estimateIndustry: DiscriminatorIndustry.Mechanical,
        isNaLicenseFlag: true,
        isUkLicenseFlag: false,
        assemblyHelperResult: false,
        expected: false,
      },
      {
        isRootFoldersLoaded: false,
        region: Discriminator.CA,
        estimateIndustry: DiscriminatorIndustry.Mechanical,
        isNaLicenseFlag: true,
        isUkLicenseFlag: false,
        assemblyHelperResult: false,
        expected: false,
      },
      {
        isRootFoldersLoaded: true,
        region: Discriminator.US,
        estimateIndustry: DiscriminatorIndustry.Electrical,
        isNaLicenseFlag: true,
        isUkLicenseFlag: false,
        assemblyHelperResult: true,
        expected: true,
      },
      {
        isRootFoldersLoaded: true,
        region: Discriminator.US,
        estimateIndustry: DiscriminatorIndustry.Electrical,
        isNaLicenseFlag: true,
        isUkLicenseFlag: false,
        assemblyHelperResult: true,
        expected: true,
      },
      {
        isRootFoldersLoaded: true,
        region: Discriminator.US,
        estimateIndustry: DiscriminatorIndustry.Mechanical,
        isNaLicenseFlag: true,
        isUkLicenseFlag: false,
        assemblyHelperResult: false,
        expected: false,
      },
      {
        isRootFoldersLoaded: true,
        region: Discriminator.US,
        estimateIndustry: DiscriminatorIndustry.Mechanical,
        isNaLicenseFlag: true,
        isUkLicenseFlag: false,
        assemblyHelperResult: false,
        expected: false,
      },
      {
        isRootFoldersLoaded: true,
        region: Discriminator.CA,
        estimateIndustry: DiscriminatorIndustry.Electrical,
        isNaLicenseFlag: true,
        isUkLicenseFlag: false,
        assemblyHelperResult: true,
        expected: true,
      },
      {
        isRootFoldersLoaded: true,
        region: Discriminator.CA,
        estimateIndustry: DiscriminatorIndustry.Electrical,
        isNaLicenseFlag: true,
        isUkLicenseFlag: false,
        assemblyHelperResult: true,
        expected: true,
      },
      {
        isRootFoldersLoaded: true,
        region: Discriminator.CA,
        estimateIndustry: DiscriminatorIndustry.Mechanical,
        isNaLicenseFlag: true,
        isUkLicenseFlag: false,
        assemblyHelperResult: false,
        expected: false,
      },
      {
        isRootFoldersLoaded: true,
        region: Discriminator.CA,
        estimateIndustry: DiscriminatorIndustry.Mechanical,
        isNaLicenseFlag: true,
        isUkLicenseFlag: false,
        assemblyHelperResult: false,
        expected: false,
      },
    ].forEach((testCase) => {
      it(`should emit ${testCase.expected} based on
        load rooted folders is ${testCase.isRootFoldersLoaded},
        region ${testCase.region},
        estimate industry ${testCase.estimateIndustry},
        isNaLicenseFlag ${testCase.isNaLicenseFlag}
        and isUkLicenseFlag ${testCase.isUkLicenseFlag}`, () => {
        const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
        const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        const applicationSettings: ApplicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
        const regionsIndustriesHelper: RegionsIndustriesHelper = TestBed.inject(RegionsIndustriesHelper);
        
        spyOnProperty(estimatesFacade, 'selectedEstimateIndustry$').and.returnValue(of(testCase.estimateIndustry));
        applicationSettings.applicationSettings$ = of({ region: testCase.region } as ApplicationSettings);
        spyOnProperty(licenseFacade, 'isNALicenseFlag$').and.returnValue(of(testCase.isNaLicenseFlag));
        spyOnProperty(licenseFacade, 'isUkLicenseFlag$').and.returnValue(of(testCase.isUkLicenseFlag));
        spyOn(regionsIndustriesHelper, 'checkIfSelectedRegionAndIndustriesAreSupported').and.returnValue(
          testCase.assemblyHelperResult
        );

        const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
        const result = [];

        service.isAssembliesTakeoffEnabled$.subscribe((res) => result.push(res));

        expect(result[0]).toEqual(testCase.expected);
      });
    });
  });

  describe('isAnnotationGroupUpdated$', () => {
    [true, false].forEach((testcase) => {
      it('should set isAnnotationGroupUpdated$ from isAnnotationGroupUpdated', () => {
        annotationsFacadeStub.isAnnotationGroupUpdated$ = of(testcase);

        const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

        const emit = [];
        subject.isAnnotationGroupUpdated$.subscribe((result) => emit.push(result));

        expect(emit[0]).toEqual(testcase);
      });
    });
  });

  it('should set userName$ with the userName$ from MepAuthenticateFacade', () => {
    const mepAuthenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    const expected = 'userName 1';
    spyOnProperty(mepAuthenticateFacade, 'userName$').and.returnValue(of(expected));

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.userName$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expected);
  });

  it('should call createLineItemsAnnotations on the TakeoffOrchestratorFacade', () => {
    const takeoffOrchestratorFacade: TakeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
    spyOn(takeoffOrchestratorFacade, 'createLineItemsAnnotations');
    const lineItems: EstimateLineItem[] = [<any>{ itemDescription: 'Bend 1' }, <any>{ itemDescription: 'Bend 2' }];
    const annotationGroup = <AnnotationGroup>{
      id: '1',
      annotations: [<Annotation>{ id: '111', type: 'circle' }],
    };

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    service.createLineItemsAnnotations(lineItems, annotationGroup);

    expect(takeoffOrchestratorFacade.createLineItemsAnnotations).toHaveBeenCalledWith(lineItems, annotationGroup);
  });

  it('should set selectedProject$ with the selectedProject$ from ProjectsFacade', () => {
    const projectsFacade: ProjectsFacade = TestBed.inject(ProjectsFacade);
    const selectedProject: ProjectResponse = <any>{
      id: 'id',
      name: 'project name',
    };
    spyOnProperty(projectsFacade, 'selectedProject$').and.returnValue(of(selectedProject));

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.selectedProject$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(selectedProject);
  });

  it('should call initializeStateForSagaTakeoff on the GraphicalTakeoffFacade', () => {
    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    service.initializeGraphicalTakeoffStateForSaga();

    expect(graphicalTakeoffFacade.initializeStateForCreateLineItemsAnnotation).toHaveBeenCalledTimes(1);
  });

  [true, false].forEach((testcase) => {
    it('should set isUnlinkedSuccessfully$', () => {
      const takeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
      spyOnProperty(takeoffOrchestratorFacade, 'isUnlinkedSuccessfully$').and.returnValue(of(testcase));
      const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

      const emit = [];
      subject.isUnlinkedSuccessfully$.subscribe((result) => emit.push(result));

      expect(emit[0]).toEqual(testcase);
    });
  });

  it('should call unlinkLineItemsAnnotation on the TakeoffOrchestratorFacade', () => {
    const takeoffOrchestratorFacade: TakeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
    spyOn(takeoffOrchestratorFacade, 'unlinkLineItemAnnotation');
    const unlinkInformation = {
      annotationGroupId: 'annotationGroupId1',
      estimateLineItemId: 'eliId1',
      estimateId: 'estId1',
    };

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    service.unlinkLineItemAnnotation(unlinkInformation);

    expect(takeoffOrchestratorFacade.unlinkLineItemAnnotation).toHaveBeenCalledWith(unlinkInformation);
  });

  [true, false].forEach((testcase) => {
    it('should set isDeleteTakeoffSuccessfully$', () => {
      const takeoffOrchestratorFacade: TakeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
      spyOnProperty(takeoffOrchestratorFacade, 'isDeleteTakeoffSuccessfully$').and.returnValue(of(testcase));
      const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

      const emit = [];
      subject.isDeleteTakeoffSuccessfully$.subscribe((result) => emit.push(result));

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

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    service.startDeleteTakeoff(deleteInformation);

    expect(takeoffOrchestratorFacade.startDeleteTakeoff).toHaveBeenCalledWith(deleteInformation);
  });

  it('should set linkSuccessResult$', () => {
    const linkSuccessResult = {
      success: true,
      estimateLineItemId: '',
      annotationGroupId: 'annotationGroupId',
      itemDescription: '',
    };

    const takeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
    spyOnProperty(takeoffOrchestratorFacade, 'linkSuccessResult$').and.returnValue(of(linkSuccessResult));
    const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

    const emit = [];
    subject.linkSuccessResult$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(linkSuccessResult);
  });

  it('should call createTakeoffHubConnection on the TakeoffOrchestratorFacade', () => {
    const takeoffOrchestratorFacade: TakeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
    spyOn(takeoffOrchestratorFacade, 'createTakeoffHubConnection');
    const estimateId = 'estId1';
    const userId = 'uId1';

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    service.createTakeoffHubConnection(estimateId, userId);

    expect(takeoffOrchestratorFacade.createTakeoffHubConnection).toHaveBeenCalledWith(estimateId, userId);
  });

  it('should call disconnectTakeoffHub on the TakeoffOrchestratorFacade', () => {
    const takeoffOrchestratorFacade: TakeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
    spyOn(takeoffOrchestratorFacade, 'disconnectTakeoffHub');
    const estimateId = 'estId1';
    const userId = 'uId1';

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    service.disconnectTakeoffHub(estimateId, userId);

    expect(takeoffOrchestratorFacade.disconnectTakeoffHub).toHaveBeenCalledWith(estimateId, userId);
  });

  it('should set unlinkErrorInformation$', () => {
    const unlinkErrorInformation = { errorMessage: 'My error' };
    const takeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
    spyOnProperty(takeoffOrchestratorFacade, 'unlinkErrorInformation$').and.returnValue(of(unlinkErrorInformation));
    const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

    const emit = [];
    subject.unlinkErrorInformation$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(unlinkErrorInformation);
  });

  it('should set deleteErrorInformation$', () => {
    const deleteErrorInformation = { errorMessage: 'error on delete' };
    const takeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
    spyOnProperty(takeoffOrchestratorFacade, 'deleteErrorInformation$').and.returnValue(of(deleteErrorInformation));
    const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

    const emit = [];
    subject.deleteErrorInformation$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(deleteErrorInformation);
  });

  it('should set updateScaleInformation$', () => {
    const updateScaleInformation = { success: true };
    const takeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
    spyOnProperty(takeoffOrchestratorFacade, 'updateScaleInformation$').and.returnValue(of(updateScaleInformation));
    const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

    const emit = [];
    subject.updateScaleInformation$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(updateScaleInformation);
  });

  describe('isPrimaryDrawingDetached$', () => {
    [true, false].forEach((testcase) => {
      it('should set isPrimaryDrawingDetached$ from SplitPrimaryDrawingFacade', () => {
        splitPrimaryDrawingFacade.isPrimaryDrawingDetached$ = of(testcase);

        const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

        const emit = [];
        subject.isPrimaryDrawingDetached$.subscribe((result) => emit.push(result));

        expect(emit[0]).toEqual(testcase);
      });
    });
  });

  describe('isPrimaryDrawingDetachable$', () => {
    [true, false].forEach((testcase) => {
      it('should set isPrimaryDrawingDetachable$ from LiceseFacade', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureSplitPrimaryDrawing$ = of(testcase);

        const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

        const emit = [];
        subject.isPrimaryDrawingDetachable$.subscribe((result) => emit.push(result));

        expect(emit[0]).toEqual(testcase);
      });
    });
  });

  it('should set currentAnnotationLinkedQty$ with the currentAnnotationLinkedQty$ from AnnotationsFacade', () => {
    const quantities = {
      totalCount: 0,
      countedCount: 0,
      totalLength: 0,
      countedLength: 0,
    } as Quantities;

    annotationsFacadeStub.currentAnnotationLinkedQty$ = of(quantities);

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.currentAnnotationLinkedQty$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(quantities);
  });

  describe('combinePrimaryDrawing', () => {
    it('should call combinePrimaryDrawing on the SplitPrimaryDrawingFacade', () => {
      const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
      service.combinePrimaryDrawing();

      expect(splitPrimaryDrawingFacade.combinePrimaryDrawing).toHaveBeenCalledTimes(1);
    });
  });

  describe('isTopazDiscoveryNaMechEnabled$', () => {
    [true, false].forEach((testcase) => {
      it('should set isTopazDiscoveryNaMechEnabled$ from featureDevTopazDiscoveryNAMech', () => {
        const licenseFacade = TestBed.inject(LicenseFacade);
        licenseFacade.featureDevTopazDiscoveryNAMech$ = of(testcase);

        const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

        const emit = [];
        subject.isTopazDiscoveryNaMechEnabled$.subscribe((result) => emit.push(result));

        expect(emit[0]).toEqual(testcase);
      });
    });
  });

  [true, false].forEach((testcase) => {
    it('should set featureEstimateLevelWBS$', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureEstimateLevelWBS$ = of(testcase);

      const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

      const emit = [];
      subject.featureEstimateLevelWBS$.subscribe((result) => emit.push(result));

      expect(emit[0]).toEqual(testcase);
    });
  });

  it('should return featureRecommendedTakeoff$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDevRecommendedTakeoff$ = of(true);

    const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

    const emit = [];
    subject.featureRecommendedTakeoff$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
  });

  it('should return isTypicalsEnabled$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDevTypicals$ = of(true);

    const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

    const emit = [];
    subject.isTypicalsEnabled$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
  });
});
