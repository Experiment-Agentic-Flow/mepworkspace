import { EMPTY, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { WbsFacade, WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { EstimateTakeoffStateService } from './estimate-takeoff-state.service';
import { DiscriminatorIndustry, Tier, WbsNode, WbsTreeFilter } from '@hcworkspace/data-models/estimate-models';
import { Drawing, DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { using } from 'jasmine-test-cases';

describe('EstimateTakeoffStateService', () => {
  const contentProviderFactoryStub = <any>{};
  const drawingFacadeStub = <any>{
    get selectedDrawing$() {
      return EMPTY;
    },
  };
  const licenseFacadeStub = <any>{
    get featureWBS$() {
      return EMPTY;
    },
    get featureProWBS$() {
      return of(false);
    },
    get featureProFixedWBS$() {
      return of(false);
    },
  };
  const estimatesFacadeStub = <any>{
    get selectedEstimateRegion$() {
      return EMPTY;
    },
    get selectedEstimateIndustry$() {
      return EMPTY;
    },
    get currency$() {
      return EMPTY;
    },
    toggleAttachmentsSlider() {},
  };
  const mepAuthenticateFacadeStub = <any>{
    get userId$() {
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
    get lastUsedNode$() {
      return EMPTY;
    },
    get customerWbsNodes$() {
      return EMPTY;
    },
    get deletedWbsNodes$() {
      return EMPTY;
    },
    getWbsReferenceData() {},
    setLastUsedNode() {},
    isManageWbsSliderOpened$: of(),
    toggleManageWbsSlider() {},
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
          provide: EstimatesFacade,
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
      ],
    })
  );

  describe('getWbsReferenceData', () => {
    it('should set regionIndustryReferenceTree$ with the object returned from getWbsReferenceData selector when featureWBS$ is true', () => {
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureWBS$').and.returnValue(of(true));

      const estimateFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
      spyOnProperty(estimateFacade, 'selectedEstimateRegion$').and.returnValue(of('UK'));
      spyOnProperty(estimateFacade, 'selectedEstimateIndustry$').and.returnValue(of('Electrical'));

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const expectedReferenceTree = <any>{ forestId: 'testForest', treeId: 'testTree' };
      const spyOnGetWbsReferenceData = spyOn(wbsFacade, 'getWbsReferenceData').and.returnValue(
        of(expectedReferenceTree)
      );

      const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
      const result = [];
      service.regionIndustryReferenceTree$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(expectedReferenceTree);
      expect(spyOnGetWbsReferenceData).toHaveBeenCalledTimes(1);
    });

    it('should not set regionIndustryReferenceTree$ with the object returned from getWbsReferenceData selector when featureWBS$ is false', () => {
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureWBS$').and.returnValue(of(false));

      const estimateFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
      spyOnProperty(estimateFacade, 'selectedEstimateRegion$').and.returnValue(of('UK'));
      spyOnProperty(estimateFacade, 'selectedEstimateIndustry$').and.returnValue(of('Electrical'));

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const spyOnGetWbsReferenceData = spyOn(wbsFacade, 'getWbsReferenceData');

      const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
      const result = [];
      service.regionIndustryReferenceTree$.subscribe((res) => result.push(res));

      expect(result.length).toEqual(0);
      expect(spyOnGetWbsReferenceData).not.toHaveBeenCalled();
    });

    using
      .cases([false, false], [true, false], [false, true])
      .it(
        'should call getWbsReferenceData with Tier.Base and Work Breakdown tree name when one or both featureProWBS and featureProFixedWBS are false',
        (featureProWBS, featureProFixedWBS) => {
          const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
          spyOnProperty(licenseFacade, 'featureWBS$').and.returnValue(of(true));
          spyOnProperty(licenseFacade, 'featureProWBS$').and.returnValue(of(featureProWBS));
          spyOnProperty(licenseFacade, 'featureProFixedWBS$').and.returnValue(of(featureProFixedWBS));

          const estimateFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
          const industry = DiscriminatorIndustry.Mechanical;
          const region = 'US';
          spyOnProperty(estimateFacade, 'selectedEstimateRegion$').and.returnValue(of(region));
          spyOnProperty(estimateFacade, 'selectedEstimateIndustry$').and.returnValue(of(industry));

          const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
          const tier = Tier.Base;
          const treeName = 'Work Breakdown';
          const wbsReferenceDataTree: WbsReferenceData = {
            forestId: 'forestId123',
            id: 'testId',
            industry: industry,
            region: region,
            treeId: 'treeId123',
            treeName: treeName,
            tier: tier,
            color: 'red',
          };
          const spyOnGetWbsReferenceData = spyOn(wbsFacade, 'getWbsReferenceData').and.returnValue(
            of(wbsReferenceDataTree)
          );

          const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
          const result = [];
          service.regionIndustryReferenceTree$.subscribe((res) => result.push(res));

          expect(result[0]).toEqual(wbsReferenceDataTree);

          const expectedWbsTreeFilter: WbsTreeFilter = {
            region: region,
            industry: industry,
            tier: tier,
            treeName: treeName,
          };
          expect(spyOnGetWbsReferenceData).toHaveBeenCalledWith(expectedWbsTreeFilter);
        }
      );

    it('should call getWbsReferenceData with Tier.Pro and WorkBreakdown4 tree name when both featureProWBS and featureProFixedWBS are true', () => {
      const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
      spyOnProperty(licenseFacade, 'featureWBS$').and.returnValue(of(true));
      spyOnProperty(licenseFacade, 'featureProWBS$').and.returnValue(of(true));
      spyOnProperty(licenseFacade, 'featureProFixedWBS$').and.returnValue(of(true));

      const estimateFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
      const industry = DiscriminatorIndustry.Mechanical;
      const region = 'US';
      spyOnProperty(estimateFacade, 'selectedEstimateRegion$').and.returnValue(of(region));
      spyOnProperty(estimateFacade, 'selectedEstimateIndustry$').and.returnValue(of(industry));

      const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
      const tier = Tier.Pro;
      const treeName = 'WorkBreakdown4';
      const wbsReferenceDataTree: WbsReferenceData = {
        forestId: 'forestId123',
        id: 'testId',
        industry: industry,
        region: region,
        treeId: 'treeId123',
        treeName: treeName,
        tier: tier,
        color: 'red',
      };
      const spyOnGetWbsReferenceData = spyOn(wbsFacade, 'getWbsReferenceData').and.returnValue(
        of(wbsReferenceDataTree)
      );

      const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
      const result = [];
      service.regionIndustryReferenceTree$.subscribe((res) => result.push(res));

      expect(result[0]).toEqual(wbsReferenceDataTree);

      const expectedWbsTreeFilter: WbsTreeFilter = {
        region: region,
        industry: industry,
        tier: tier,
        treeName: treeName,
      };
      expect(spyOnGetWbsReferenceData).toHaveBeenCalledWith(expectedWbsTreeFilter);
    });
  });

  it('should set customerForest$ with the customerForestId$ from WbsFacade', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const expectedCustomerForest = 'testForest';
    spyOnProperty(wbsFacade, 'customerForestId$').and.returnValue(of(expectedCustomerForest));

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.customerForest$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expectedCustomerForest);
  });

  it('should set nodesLoaded$ with the nodesLoaded$ from WbsFacade', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const expected = true;
    spyOnProperty(wbsFacade, 'nodesLoaded$').and.returnValue(of(expected));

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.nodesLoaded$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expected);
  });

  it('should set customerWbsNodes$ with the customerWbsNodes$ from WbsFacade', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const expected = 'testWbsNode';
    spyOnProperty(wbsFacade, 'customerWbsNodes$').and.returnValue(of(expected));

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.customerWbsNodes$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expected);
  });

  it('should set deletedWbsNodes$ with the deletedWbsNodes$ from WbsFacade', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const expected = 'testWbsTestNode';
    spyOnProperty(wbsFacade, 'deletedWbsNodes$').and.returnValue(of(expected));

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.deletedWbsNodes$.subscribe((res) => result.push(res));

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

  it('should set lastUsedNode$ with the lastUsedNode$ from WbsFacade', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const expected: WbsNode = { nodeName: 'Level1', id: '12', treeId: '5665', forestId: '99834' };
    spyOnProperty(wbsFacade, 'lastUsedNode$').and.returnValue(of(expected));

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.lastUsedNode$.subscribe((res) => result.push(res));

    expect(result[0]).toEqual(expected);
  });

  it('should return isManageWbsSliderOpened$ from WbsFacade', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    wbsFacade.isManageWbsSliderOpened$ = of(true);

    const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

    const emit = [];
    subject.isManageWbsSliderOpened$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
  });

  it('should call toggleManageWbsSlider on the WbsFacade', () => {
    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    spyOn(wbsFacade, 'toggleManageWbsSlider');

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    service.toggleManageWbsSlider(true);

    expect(wbsFacade.toggleManageWbsSlider).toHaveBeenCalledWith(true);
  });

  it('should return isAttachmentsSliderOpened$ from EstimatesFacade', () => {
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.isAttachmentsSliderOpened$ = of(true);

    const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

    const emit = [];
    subject.isAttachmentsSliderOpened$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
  });

  it('should call toggleAttachmentsSlider on the EstimatesFacade', () => {
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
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

  it('should return featureCustomizeAssembly$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureCustomizeAssembly$ = of(true);

    const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

    const emit = [];
    subject.isCustomizeAssemblyEnabled$.subscribe((result) => emit.push(result));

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
      status: 1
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

  it('should return isfeatureProWbsEnabled$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureProWBS$').and.returnValue(of(true));

    const subject: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);

    const emit = [];
    subject.isfeatureProWbsEnabled$.subscribe((result) => emit.push(result));

    expect(emit[0]).toEqual(true);
  });
});
