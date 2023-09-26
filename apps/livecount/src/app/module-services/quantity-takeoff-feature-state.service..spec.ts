import { TestBed } from '@angular/core/testing';
import { QuantityTakeoffFeatureStateService } from './quantity-takeoff-feature-state.service';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { MockService } from 'ng-mocks';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { EMPTY, of } from 'rxjs';
import { CrudOperation } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

describe('QuantityTakeoffFeatureStateService', () => {
  let annotationsFacadeStub: AnnotationsFacade;
  let mepAuthenticateFacadeStub: MepAuthenticateFacade;
  let estimatesFacadeStub: EstimatesFacade;
  let drawingsFacadeStub: DrawingsFacade;
  let mepGridViewsFacadeStub: MepGridViewsFacade;
  let customerFacade: CustomerFacade;

  beforeEach(() => {
    annotationsFacadeStub = MockService(AnnotationsFacade);
    annotationsFacadeStub.isAnnotationGroupDeleted$ = EMPTY;
    annotationsFacadeStub.isAnnotationGroupError$ = EMPTY;
    spyOnAllFunctions(annotationsFacadeStub);

    mepAuthenticateFacadeStub = MockService(MepAuthenticateFacade, {
      userId$: EMPTY,
    });

    estimatesFacadeStub = MockService(EstimatesFacade, {
      selectedEstimateId$: EMPTY,
    });

    drawingsFacadeStub = MockService(DrawingsFacade, {
      selectedId$: EMPTY,
    });

    mepGridViewsFacadeStub = MockService(MepGridViewsFacade, {
      views$: EMPTY,
      selectedView$: EMPTY,
      createdView$: EMPTY,
      isApplicationSettingsGroupExists$: EMPTY,
      isGridViewUpdated$: EMPTY,
    });
    spyOnAllFunctions(mepGridViewsFacadeStub);

    customerFacade = MockService(CustomerFacade, {
      selectedCustomerId$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        QuantityTakeoffFeatureStateService,
        { provide: AnnotationsFacade, useValue: annotationsFacadeStub },
        {
          provide: MepAuthenticateFacade,
          useFactory: () => mepAuthenticateFacadeStub,
        },
        {
          provide: EstimatesFacade,
          useFactory: () => estimatesFacadeStub,
        },
        {
          provide: DrawingsFacade,
          useFactory: () => drawingsFacadeStub,
        },
        {
          provide: MepGridViewsFacade,
          useValue: mepGridViewsFacadeStub,
        },
        {
          provide: CustomerFacade,
          useFactory: () => customerFacade,
        },
      ],
    });
  });

  it('should be created', () => {
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    expect(service).toBeTruthy();
  });

  it('should create annotation group', () => {
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);

    service.createAnnotationGroup({ groupId: '1' });

    expect(annotationsFacadeStub.createAnnotationGroup).toHaveBeenCalledWith({ groupId: '1' });
  });

  it('should reset current takeoff', () => {
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);

    service.resetCurrentTakeoff();

    expect(annotationsFacadeStub.resetCurrentTakeoff).toHaveBeenCalled();
  });

  it('should load annotations for drawing', () => {
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);

    service.loadAnnotationsForDrawing('1');

    expect(annotationsFacadeStub.loadAnnotationsForDrawing).toHaveBeenCalledWith('1');
  });

  it('should set userId$ with the userId$ from MepAuthenticateFacade', () => {
    const mepAuthenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.userId$ = of('userId');

    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    let result = '';
    service.userId$.subscribe((userId) => (result = userId));

    expect(result).toEqual('userId');
  });

  it('should set viewSettingsGroupKey with the userId$ from MepAuthenticateFacade and customer id from customer facade', () => {
    const mepAuthenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.userId$ = of('userId');

    let customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.selectedCustomerId$ = of("123");

    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    expect(service.viewSettingsGroupKey).toEqual('123.livecount-next.userId.mepGridViews');
  });

  it('should save annotation groups for quantity takeoff item', () => {
    const annotationGroups = [
      {
        annotationGroup: {
          id: 'id1',
          drawingId: 'drawingId',
          estimateId: 'estimateId',
          estimateLineItemId: null,
          measureType: null,
          annotations: [<any>{ id: 'test' }],
          user: {
            id: 'def43',
            name: 'potter',
          },
        },
        crudOperation: CrudOperation.save,
        actionType: null,
      },
      {
        annotationGroup: {
          id: 'id2',
          drawingId: 'drawingId',
          estimateId: 'estimateId',
          estimateLineItemId: null,
          measureType: null,
          annotations: [<any>{ id: 'test' }],
          user: {
            id: 'def43',
            name: 'potter',
          },
        },
        crudOperation: CrudOperation.save,
        actionType: null,
      },
    ];

    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);

    service.saveAnnotationGroups(annotationGroups);

    expect(annotationsFacadeStub.saveAnnotationGroups).toHaveBeenCalledWith(annotationGroups);
  });

  it('should delete annotation groups by quantity takeoff item id', () => {
    const quantityTakeoffId = 'q-1';
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);

    service.deleteAnnotationGroupByQuantityTakeoffId(quantityTakeoffId);

    expect(annotationsFacadeStub.deleteAnnotationGroupByEstimateLineItemId).toHaveBeenCalledWith(quantityTakeoffId);
  });

  it('should set selectedEstimateId$ with the selectedEstimateId$ from EstimatesFacade', () => {
    const estimatesFacade: EstimatesFacade = TestBed.inject(EstimatesFacade);
    estimatesFacade.selectedEstimateId$ = of('e-1');

    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    let result = '';
    service.selectedEstimateId$.subscribe((id) => (result = id));

    expect(result).toEqual('e-1');
  });

  it('should set activeDrawingId$ with the selectedId$ from DrawingsFacade', () => {
    const estimatesFacade: DrawingsFacade = TestBed.inject(DrawingsFacade);
    estimatesFacade.selectedId$ = of('d-1');

    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    let result = '';
    service.activeDrawingId$.subscribe((id) => (result = id));

    expect(result).toEqual('d-1');
  });

  it('should set isAnnotationGroupDeleted$ from AnnotationsFacade', () => {
    const annotationsFacade: AnnotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.isAnnotationGroupDeleted$ = of(true);

    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    let result = false;
    service.isAnnotationGroupDeleted$.subscribe((deleted) => (result = deleted));

    expect(result).toBeTruthy();
  });

  it('should set isAnnotationGroupDeletionFailed$ from AnnotationsFacade', () => {
    const annotationsFacade: AnnotationsFacade = TestBed.inject(AnnotationsFacade);
    annotationsFacade.isAnnotationGroupError$ = of(true);

    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    let result = false;
    service.isAnnotationGroupDeletionFailed$.subscribe((error) => (result = error));

    expect(result).toBeTruthy();
  });

  it('should get All Mep Grid Views from facade', () => {
    const viewSettingsGroupKey = '123.livecount-next.userId.mepGridViews';
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    service.viewSettingsGroupKey = viewSettingsGroupKey;

    service.getAllMepGridViews();

    expect(mepGridViewsFacadeStub.getAllMepGridViews).toHaveBeenCalledWith(viewSettingsGroupKey);
  });

  it('should save Mep Grid View', () => {
    const viewSettingsGroupKey = '123.livecount-next.userId.mepGridViews';
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    service.viewSettingsGroupKey = viewSettingsGroupKey;
    const view = {id: '1', name: 'new view', gridConfig: []};

    service.saveMepGridView(view);

    expect(mepGridViewsFacadeStub.saveMepGridView).toHaveBeenCalledWith(viewSettingsGroupKey, view);
  });

  it('should update Mep Grid View', () => {
    const viewSettingsGroupKey = '123.livecount-next.userId.mepGridViews';
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    service.viewSettingsGroupKey = viewSettingsGroupKey;

    service.updateMepGridView('1','', '');

    expect(mepGridViewsFacadeStub.updateMepGridView).toHaveBeenCalledWith(viewSettingsGroupKey, '1', '', '');
  });

  it('should set Selected View', () => {
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    const view = {id: '1', name: 'new view', gridConfig: []};

    service.setSelectedView(view);

    expect(mepGridViewsFacadeStub.setSelectedView).toHaveBeenCalledWith(view);
  });

  it('should check Application Settings whether the Group Exists', () => {
    const viewSettingsGroupKey = '123.livecount-next.userId.mepGridViews';
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    service.viewSettingsGroupKey = viewSettingsGroupKey;

    service.checkApplicationSettingsGroupExists();

    expect(mepGridViewsFacadeStub.checkApplicationSettingsGroupExists).toHaveBeenCalledWith(viewSettingsGroupKey);
  });

  it('should set Is Grid Updated Flag', () => {
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);

    service.setIsGridUpdatedFlag(true);

    expect(mepGridViewsFacadeStub.setIsGridUpdatedFlag).toHaveBeenCalledWith(true);
  });
});
