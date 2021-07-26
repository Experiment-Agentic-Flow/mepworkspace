import { EMPTY, of } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { ContentProviderFactory } from '../services/factories/content-provider.factory';
import { EstimateTakeoffStateService } from './estimate-takeoff-state.service';
import { EstimateItemHelper } from '../services/estimate-item-helper.service';
import { EstimateLineItem, WbsNode } from '@hcworkspace/data-models/estimate-models';
import { Drawing, DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';

describe('EstimateTakeoffStateService', () => {
  const contentProviderFactoryStub = <any>{};
  const drawingFacadeStub=<any>{
    get selectedDrawing$() {
      return EMPTY;
    },
  };
  const licenseFacadeStub = <any>{
    get featureWBS$() {
      return EMPTY;
    },
    get featureBaseManageWBS$() {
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
    get currency$() {
      return EMPTY;
    },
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
    get customerWbsNodes$(){
      return EMPTY;
    },
    get deletedWbsNodes$(){
      return EMPTY;
    },
    getWbsReferenceData() {},
    setLastUsedNode() {},
    isManageWbsSliderOpened$: of(),
    toggleManageWbsSlider() {},
  };

  const estimateItemHelperStub: EstimateItemHelper = <any>{
    addEstimateItem() {},
    buildItemWbsMetadata() {},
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
        {
          provide: EstimateItemHelper,
          useFactory: () => estimateItemHelperStub,
        },
      ],
    })
  );

  it('should set regionIndustryReferenceTree$ with the object returned from getWbsReferenceData selector when featureWBS$ is true', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    spyOnProperty(licenseFacade, 'featureWBS$').and.returnValue(of(true));

    const estimateFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    spyOnProperty(estimateFacade, 'selectedEstimateRegion$').and.returnValue(of('UK'));
    spyOnProperty(estimateFacade, 'selectedEstimateIndustry$').and.returnValue(of('Electrical'));

    const wbsFacade: WbsFacade = TestBed.inject(WbsFacade);
    const expectedReferenceTree = <any>{ forestId: 'testForest', treeId: 'testTree' };
    const spyOnGetWbsReferenceData = spyOn(wbsFacade, 'getWbsReferenceData').and.returnValue(of(expectedReferenceTree));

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

  it('should call addEstimateItem method from estimateItemHelper when addEstimateItem is called ', () => {
    const estimateItemHelper: EstimateItemHelper = TestBed.inject(EstimateItemHelper);
    const addEstimateItemSpy = spyOn(estimateItemHelper, 'addEstimateItem');

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const estimateLineItem = <EstimateLineItem>{
      id: 'testId',
      quantity: 6,
    };
    const node: WbsNode = { nodeName: 'Level1', id: '12', treeId: '5665', forestId: '99834' };
    service.addEstimateItem(estimateLineItem, node);

    expect(addEstimateItemSpy).toHaveBeenCalledWith(estimateLineItem, node);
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

  it('should set isBaseManageWbsEnabled$ with the isBaseManageWbsEnabled$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    const expected = true;
    spyOnProperty(licenseFacade, 'featureBaseManageWBS$').and.returnValue(of(expected));

    const service: EstimateTakeoffStateService = TestBed.inject(EstimateTakeoffStateService);
    const result = [];
    service.isBaseManageWbsEnabled$.subscribe((res) => result.push(res));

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
  
  it('should set selectedDrawing$ with the selectedDrawing$ from DrawingsFacade', () => {
    const drawingsFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    const expected: Drawing = {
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
      userId: 'userId'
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
});
