import { TestBed } from '@angular/core/testing';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { CrudOperation } from '@hcworkspace/shared/estimating/annotations/model';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { QuantityTakeoffFeatureStateService } from './quantity-takeoff-feature-state.service';

describe('QuantityTakeoffFeatureStateService', () => {
  let annotationsFacade: AnnotationsFacade;
  let mepAuthenticateFacade: MepAuthenticateFacade;
  let mepGridViewsFacade: MepGridViewsFacade;
  let modelsFacade: ModelsFacade;

  beforeEach(() => {
    annotationsFacade = MockService(AnnotationsFacade);
    annotationsFacade.isAnnotationGroupDeleted$ = EMPTY;
    annotationsFacade.isAnnotationGroupError$ = EMPTY;
    annotationsFacade.annotationsSaved$ = EMPTY;
    spyOnAllFunctions(annotationsFacade);

    mepGridViewsFacade = MockService(MepGridViewsFacade, {
      views$: EMPTY,
      selectedView$: EMPTY,
      createdView$: EMPTY,
      isGridViewUpdated$: EMPTY,
      isApplicationSettingsGroupExists$: EMPTY,
    });
    spyOnAllFunctions(mepGridViewsFacade);

    mepAuthenticateFacade = MockService(MepAuthenticateFacade, {
      userId$: EMPTY,
    });

    modelsFacade = MockService(ModelsFacade);

    TestBed.configureTestingModule({
      providers: [
        QuantityTakeoffFeatureStateService,
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
        { provide: MepGridViewsFacade, useValue: mepGridViewsFacade },
        { provide: ModelsFacade, useValue: modelsFacade },
      ],
    });
  });

  it('should be created', () => {
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    expect(service).toBeTruthy();
  });

  it('should load annotations for drawing', () => {
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);

    service.loadAnnotationsForDrawing('1');

    expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledWith('1');
  });

  it('should toggle Create View Dialog', () => {
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);

    service.showCreateViewDialog(true);

    expect(mepGridViewsFacade.showCreateViewDialog).toHaveBeenCalledWith(true);
  });

  it('should set userId$ with the userId$ from MepAuthenticateFacade', () => {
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

    expect(annotationsFacade.saveAnnotationGroups).toHaveBeenCalledWith(annotationGroups);
  });

  it('should delete a list of annotation groups by quantity takeoff item id', () => {
    const quantityTakeoffId = 'q-1';
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);

    service.deleteAnnotationGroupsByQuantityTakeoffIds([quantityTakeoffId]);

    expect(annotationsFacade.deleteAnnotationGroupsByItemIds).toHaveBeenCalledWith([quantityTakeoffId]);
  });

  it('should set isAnnotationGroupDeleted$ from AnnotationsFacade', () => {
    annotationsFacade.isAnnotationGroupDeleted$ = of(true);

    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    let result = false;
    service.isAnnotationGroupDeleted$.subscribe((deleted) => (result = deleted));

    expect(result).toBeTruthy();
  });

  it('should set isAnnotationGroupDeletionFailed$ from AnnotationsFacade', () => {
    annotationsFacade.isAnnotationGroupError$ = of(true);

    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    let result = false;
    service.isAnnotationGroupDeletionFailed$.subscribe((error) => (result = error));

    expect(result).toBeTruthy();
  });

  it('should set annotationsSaved$ from AnnotationsFacade', () => {
    const annotationsSaved = {
      annotationGroupIds: ['1'],
      drawingId: '1',
      replacedAnnotationGroups: [],
      correlationId: '1',
    };
    annotationsFacade.annotationsSaved$ = of(annotationsSaved);

    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    let result = {};
    service.annotationsSaved$.subscribe((saved) => (result = saved));

    expect(result).toEqual(annotationsSaved);
  });

  it('should get All Mep Grid Views from facade', () => {
    const viewSettingsGroupKey = '123.livecount-next.userId.mepGridViews';
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    service.viewSettingsGroupKey = viewSettingsGroupKey;

    service.getAllMepGridViews();

    expect(mepGridViewsFacade.getAllMepGridViews).toHaveBeenCalledWith(viewSettingsGroupKey);
  });

  it('should save Mep Grid View', () => {
    const viewSettingsGroupKey = '123.livecount-next.userId.mepGridViews';
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    service.viewSettingsGroupKey = viewSettingsGroupKey;
    const view = { id: '1', name: 'new view', gridConfig: [] };

    service.saveMepGridView(view);

    expect(mepGridViewsFacade.saveMepGridView).toHaveBeenCalledWith(viewSettingsGroupKey, view);
  });

  it('should update Mep Grid View', () => {
    const viewSettingsGroupKey = '123.livecount-next.userId.mepGridViews';
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    service.viewSettingsGroupKey = viewSettingsGroupKey;

    service.updateMepGridView('1', '', '');

    expect(mepGridViewsFacade.updateMepGridView).toHaveBeenCalledWith(viewSettingsGroupKey, '1', '', '');
  });

  it('should set Selected View', () => {
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    const view = { id: '1', name: 'new view', gridConfig: [] };

    service.setSelectedView(view);

    expect(mepGridViewsFacade.setSelectedView).toHaveBeenCalledWith(view);
  });

  it('should check Application Settings whether the Group Exists', () => {
    const viewSettingsGroupKey = '123.livecount-next.userId.mepGridViews';
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    service.viewSettingsGroupKey = viewSettingsGroupKey;

    service.checkApplicationSettingsGroupExists();

    expect(mepGridViewsFacade.checkApplicationSettingsGroupExists).toHaveBeenCalledWith(viewSettingsGroupKey);
  });

  it('should set Is Grid Updated Flag', () => {
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);

    service.setIsGridUpdated(true);

    expect(mepGridViewsFacade.setIsGridUpdated).toHaveBeenCalledWith(true);
  });

  it('should get All Document Names', () => {
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);

    const result = service.getAllDocumentNames();

    expect(result).toEqual([]);
  });
});
