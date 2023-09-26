import { TestBed } from '@angular/core/testing';
import { QuantityTakeoffFeatureStateService } from './quantity-takeoff-feature-state.service';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { MockService } from 'ng-mocks';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { EMPTY, of } from 'rxjs';
import { CrudOperation } from '@hcworkspace/shared/estimating/annotations/model';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';

describe('QuantityTakeoffFeatureStateService', () => {
  let annotationsFacadeStub: AnnotationsFacade;
  let mepAuthenticateFacadeStub: MepAuthenticateFacade;
  let mepGridViewsFacadeStub: MepGridViewsFacade;

  beforeEach(() => {
    annotationsFacadeStub = MockService(AnnotationsFacade);
    annotationsFacadeStub.isAnnotationGroupDeleted$ = EMPTY;
    annotationsFacadeStub.isAnnotationGroupError$ = EMPTY;
    spyOnAllFunctions(annotationsFacadeStub);

    mepGridViewsFacadeStub = MockService(MepGridViewsFacade, {
      views$: EMPTY,
      selectedView$: EMPTY,
      createdView$: EMPTY,
      isGridViewUpdated$: EMPTY,
      isApplicationSettingsGroupExists$: EMPTY,
    });
    spyOnAllFunctions(mepGridViewsFacadeStub);

    mepAuthenticateFacadeStub = MockService(MepAuthenticateFacade, {
      userId$: EMPTY,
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
          provide: MepGridViewsFacade,
          useFactory: () => mepGridViewsFacadeStub,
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

  it('should toggle Create View Dialog', () => {
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);

    service.showCreateViewDialog(true);

    expect(mepGridViewsFacadeStub.showCreateViewDialog).toHaveBeenCalledWith(true);
  });

  it('should set userId$ with the userId$ from MepAuthenticateFacade', () => {
    const mepAuthenticateFacade: MepAuthenticateFacade = TestBed.inject(MepAuthenticateFacade);
    mepAuthenticateFacade.userId$ = of('userId');

    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    let result = '';
    service.userId$.subscribe((userId) => (result = userId));

    expect(result).toEqual('userId');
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
