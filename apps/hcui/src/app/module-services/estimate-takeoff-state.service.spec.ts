import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';
import { EMPTY, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { WbsFacade, WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { EstimateTakeoffStateService } from './estimate-takeoff-state.service';
import { ContentProvider, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { Annotation, AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Currency } from '@hcworkspace/shared/legacy/utils-common';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { GraphicalTakeoffFacade } from '@hcworkspace/takeoff/graphical/data-access';

describe('EstimateTakeoffStateService', () => {
  const contentProviderFactoryStub = <any>{
    get takeoffAssemblyFavoritesContentProviders$() {
      return EMPTY;
    },
    get assembliesContentProviders$() {
      return EMPTY;
    },
    get libraryContentProviders$(){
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
    get featureDevPriceLabourUnit$() {
      return EMPTY;
    },
    get isNALicenseFlag$() {
      return of(false);
    },
    get featureDevAddTakeoffSaga$() {
      return EMPTY;
    },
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
    toggleAttachmentsSlider() {},
  };
  const mepAuthenticateFacadeStub = <any>{
    get userId$() {
      return EMPTY;
    },
    get userName$() {
      return EMPTY;
    },
  };
  const annotationsFacadeStub = <any>{
    get currentAnnotation$() {
      return EMPTY;
    },
  };
  const contentViewTypeServiceStub = <any>{};
  const wbsFacadeStub = <any>{
    get customerForestId$() {
      return EMPTY;
    },
    get nodesLoaded$() {
      return EMPTY;
    },
    get customerWbsNodes$() {
      return EMPTY;
    },
    get allWbsReferenceData$() {
      return EMPTY;
    },
    getWbsReferenceData() {},
    loadNodes() {},
    getTreeIdColors() {},
  };

  const takeoffOrchestratorFacadeStub = <any>{
    saveTakeoff() {},
  };

  const projectsFacadeStub = <any>{
    get selectedProject$() {
      return EMPTY;
    },
  };

  const graphicalTakeoffFacadeStub = <any>{
    initializeStateForSagaTakeoff() {}
  };

  beforeEach(() =>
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
          useFactory: () => graphicalTakeoffFacadeStub,
        },
      ],
    })
  );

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

  it('should set assemblyFavoritesContentProviders$ with the assemblyFavoritesContentProviders$ from ContentProviderFactory', () => {
    const contentProviderFactory: ContentProviderFactory = TestBed.inject(ContentProviderFactory);
    const expectedFavoritesContentProvider = <ContentProvider[]>[
      {
        providerKey: 'noAssembliesFavorites',
        contentSearchConfig: <any>{ providerName: 'favorites' },
      },
    ];
    spyOnProperty(contentProviderFactory, 'takeoffAssemblyFavoritesContentProviders$').and.returnValue(
      of(expectedFavoritesContentProvider)
    );

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.assemblyFavoritesContentProviders$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expectedFavoritesContentProvider);
  });

  it('should set assembliesContentProviders$ with the assembliesContentProviders$ from ContentProviderFactory', () => {
    const contentProviderFactory: ContentProviderFactory = TestBed.inject(ContentProviderFactory);
    const expectedAssembliesContentProvider = <ContentProvider[]>[
      {
        providerKey: 'assemblies',
        contentSearchConfig: <any>{ providerName: 'assemblies' },
      },
    ];
    spyOnProperty(contentProviderFactory, 'assembliesContentProviders$').and.returnValue(
      of(expectedAssembliesContentProvider)
    );

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.assembliesContentProviders$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expectedAssembliesContentProvider);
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

  it('should set customerWbsNodes$ with the customerWbsNodes$ from WbsFacade', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const expected = <any>[{ id: '1234' }];
    spyOnProperty(wbsFacade, 'customerWbsNodes$').and.returnValue(of(expected));

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.customerWbsNodes$.subscribe((res) => result.push(res));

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

  it('should return featureServerSideCalculations$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureServerSideCalculations$ = of(true);

    const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

    const emit = [];
    subject.featureServerSideCalculations$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
  });

  it('should return isDuplicateRowAuditTrailEnabled$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDuplicateRowAuditTrail$ = of(true);

    const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

    const emit = [];
    subject.isDuplicateRowAuditTrailEnabled$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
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

  it('should set splitPriceAndLaborUnitEnabled$ with the featureDevPriceLabourUnit$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureDevPriceLabourUnit$').and.returnValue(of(true));

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    let result = false;
    service.splitPriceAndLaborUnitEnabled$.subscribe((res) => (result = res));

    expect(result).toEqual(true);
  });

  describe('isAssembliesTakeoffEnabled$', () => {
    it('should emit to true if is a North America License and an Electrical estimate', () => {
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      const estimatesFacade: HcuiEstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
      spyOnProperty(licenseFacade, 'isNALicenseFlag$').and.returnValue(of(true));
      spyOnProperty(estimatesFacade, 'selectedEstimateIndustry$').and.returnValue(of(DiscriminatorIndustry.Electrical));

      const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
      const result = [];

      service.isAssembliesTakeoffEnabled$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(true);
    });

    [
      { isNaLicense: true, estimateIndustry: DiscriminatorIndustry.Mechanical },
      { isNaLicense: false, estimateIndustry: DiscriminatorIndustry.Electrical },
      { isNaLicense: false, estimateIndustry: DiscriminatorIndustry.Mechanical },
    ].forEach((value) =>
      it(`should emit false when isNaLicense is ${value.isNaLicense} and estimateIndustry is ${value.estimateIndustry}`, () => {
        const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
        const estimatesFacade: EstimatesFacade = TestBed.inject(HcuiEstimatesFacade);
        spyOnProperty(licenseFacade, 'isNALicenseFlag$').and.returnValue(of(value.isNaLicense));
        spyOnProperty(estimatesFacade, 'selectedEstimateIndustry$').and.returnValue(of(value.estimateIndustry));

        const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
        const result = [];

        service.isAssembliesTakeoffEnabled$.subscribe((res) => result.push(res));

        expect(result[0]).toEqual(false);
      })
    );
  });

  [true, false].forEach((value) =>
    it('should set isDevAddTakeoffSaga$ with the featureDevAddTakeoffSaga$ from LicenseFacade', () => {
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureDevAddTakeoffSaga$').and.returnValue(of(value));

      const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
      const result = [];
      service.isDevAddTakeoffSagaEnabled$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(value);
    })
  );

  it('should set currentAnnotation$ with the currentAnnotation$ from AnnotationsFacade', () => {
    const annotation = {
      drawingId: 'drawingId',
      estimateId: 'estimateId',
      annotations: [],
    };
    const annotationsFacade: AnnotationsFacade = TestBed.inject(AnnotationsFacade);
    spyOnProperty(annotationsFacade, 'currentAnnotation$').and.returnValue(of(<any>annotation));

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.currentAnnotation$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(annotation);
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

  it('should call saveTakeoff on the TakeoffOrchestratorFacade', () => {
    const takeoffOrchestratorFacade: TakeoffOrchestratorFacade = TestBed.inject(TakeoffOrchestratorFacade);
    spyOn(takeoffOrchestratorFacade, 'saveTakeoff');
    const lineItems: EstimateLineItem[] = [<any>{ itemDescription: 'Bend 1' }, <any>{ itemDescription: 'Bend 2' }];
    const annotationGroup = <AnnotationGroup>{
      id: '1',
      annotations: [<Annotation>{ id: '111', type: 'circle' }],
    };

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    service.saveTakeoff(lineItems, annotationGroup);

    expect(takeoffOrchestratorFacade.saveTakeoff).toHaveBeenCalledWith(lineItems, annotationGroup);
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

  [true, false].forEach((testcase) => {
    it('should set featureDevBreadcrumbs$ with licenseFacade.featureDevBreadcrumbs$', () => {
      const licenseFacade = TestBed.inject(LicenseFacade);
      licenseFacade.featureDevBreadcrumbs$ = of(testcase);
      const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

      const emit = [];
      subject.featureDevBreadcrumbs$.subscribe((result) => emit.push(result));

      expect(emit[0]).toEqual(testcase);
    });
  });

  it('should call initializeStateForSagaTakeoff on the GraphicalTakeoffFacade', () => {
    const graphicalTakeoffFacade: GraphicalTakeoffFacade = TestBed.inject(GraphicalTakeoffFacade);
    spyOn(graphicalTakeoffFacade, 'initializeStateForSagaTakeoff');

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    service.initializeGraphicalTakeoffStateForSaga();

    expect(graphicalTakeoffFacade.initializeStateForSagaTakeoff).toHaveBeenCalledTimes(1);
  });
});
