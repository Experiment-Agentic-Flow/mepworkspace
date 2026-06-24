import { TestBed } from '@angular/core/testing';
import { GridViewsFacade } from '@hcworkspace/shared/estimating/grid-views/data-access';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import { Model3D, StatusType } from '@hcworkspace/livecount/models/model';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroupSaveObject, CrudOperation } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { QuantityTakeoffFeatureStateService } from './quantity-takeoff-feature-state.service';

describe('QuantityTakeoffFeatureStateService', () => {
  let annotationsFacadeStub: AnnotationsFacade;
  let mepAuthenticateFacadeStub: MepAuthenticateFacade;
  let estimatesFacadeStub: EstimatesFacade;
  let drawingsFacadeStub: DrawingsFacade;
  let mepGridViewsFacadeStub: GridViewsFacade;
  let customerFacade: CustomerFacade;
  let modelsFacade: ModelsFacade;

  beforeEach(() => {
    annotationsFacadeStub = MockService(AnnotationsFacade);
    annotationsFacadeStub.isAnnotationGroupDeleted$ = EMPTY;
    annotationsFacadeStub.isAnnotationGroupError$ = EMPTY;
    annotationsFacadeStub.annotationsSaved$ = EMPTY;
    spyOnAllFunctions(annotationsFacadeStub);

    mepAuthenticateFacadeStub = MockService(MepAuthenticateFacade, {
      userId$: EMPTY,
    });

    estimatesFacadeStub = MockService(EstimatesFacade, {
      selectedEstimateId$: EMPTY,
      selectedEstimateProjectId$: EMPTY,
    });

    drawingsFacadeStub = MockService(DrawingsFacade, {
      selectedId$: EMPTY,
      selectedDrawing$: EMPTY,
      allActiveDrawings$: EMPTY,
    });

    mepGridViewsFacadeStub = MockService(GridViewsFacade, {
      views$: () => EMPTY,
      isApplicationSettingsGroupExists$: () => EMPTY,
    });
    spyOnAllFunctions(mepGridViewsFacadeStub);

    customerFacade = MockService(CustomerFacade, {
      selectedCustomerId$: EMPTY,
    });

    modelsFacade = MockService(ModelsFacade, {
      models$: EMPTY,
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
          provide: GridViewsFacade,
          useValue: mepGridViewsFacadeStub,
        },
        {
          provide: CustomerFacade,
          useFactory: () => customerFacade,
        },
        {
          provide: ModelsFacade,
          useFactory: () => modelsFacade,
        },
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

    expect(annotationsFacadeStub.loadAnnotationsForDrawing).toHaveBeenCalledWith('1');
  });

  it('should set userId$ with the userId$ from MepAuthenticateFacade', () => {
    mepAuthenticateFacadeStub.userId$ = of('userId');

    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    let result = '';
    service.userId$.subscribe((userId) => (result = userId));

    expect(result).toEqual('userId');
  });

  it('should save annotation groups for quantity takeoff item', () => {
    const annotationGroups: AnnotationGroupSaveObject[] = [
      {
        annotationGroup: {
          id: 'id1',
          drawingId: 'drawingId',
          estimateId: 'estimateId',
          estimateLineItemId: null,
          annotations: [<any>{ id: 'test' }],
          user: {
            id: 'def43',
            name: 'potter',
          },
          order: 1,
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
          annotations: [<any>{ id: 'test' }],
          user: {
            id: 'def43',
            name: 'potter',
          },
          order: 2,
        },
        crudOperation: CrudOperation.save,
        actionType: null,
      },
    ];

    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);

    service.saveAnnotationGroups(annotationGroups);

    expect(annotationsFacadeStub.saveAnnotationGroups).toHaveBeenCalledWith(annotationGroups);
  });

  it('should delete a list of annotation groups by quantity takeoff item id', () => {
    const quantityTakeoffId = 'q-1';
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);

    service.deleteAnnotationGroupsByQuantityTakeoffIds([quantityTakeoffId]);

    expect(annotationsFacadeStub.deleteAnnotationGroupsByItemIds).toHaveBeenCalledWith([quantityTakeoffId]);
  });

  it('should set activeDrawingId$ with the selectedId$ from DrawingsFacade', () => {
    drawingsFacadeStub.selectedId$ = of('d-1');

    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    let result = '';
    service.activeDrawingId$.subscribe((id) => (result = id));

    expect(result).toEqual('d-1');
  });

  it('should set isAnnotationGroupDeleted$ from AnnotationsFacade', () => {
    annotationsFacadeStub.isAnnotationGroupDeleted$ = of(true);

    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    let result = false;
    service.isAnnotationGroupDeleted$.subscribe((deleted) => (result = deleted));

    expect(result).toBeTruthy();
  });

  it('should set isAnnotationGroupDeletionFailed$ from AnnotationsFacade', () => {
    annotationsFacadeStub.isAnnotationGroupError$ = of(true);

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
    annotationsFacadeStub.annotationsSaved$ = of(annotationsSaved);

    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
    let result = {};
    service.annotationsSaved$.subscribe((saved) => (result = saved));

    expect(result).toEqual(annotationsSaved);
  });

  describe('getAllDocumentNames', () => {
    let drawing = {
      id: '1',
      name: 'drawing 1',
      connectFileId: '',
      userId: '',
      originalFileName: '',
      thumbnailPath: '',
      estimateId: '',
      scaleId: '',
      rotation: 0,
      drawingStatus: '',
      pageNumber: 0,
      order: 0,
      isConverting: false,
      createdDate: '',
      scale: undefined,
      isDigitalDrawing: false,
      isNoDrawing: false,
      status: StatusType.None,
      hasAnnotations: false,
    } as Drawing;
    let model3D: Model3D = {
      id: 'modelID',
      estimateId: '',
      customerId: 'CustomerId',
      status: '',
      groupingDefinition: [],
      selectedItemTypes: [],
      activeProperties: [],
      activeVersion: {
        connectVersionId: '1',
        connectFileId: '',
        name: '3D Model File Name',
        versionNumber: 1,
        isModelConverted: false,
        uploadedAt: '',
        thumbnailPath: '',
      },
      versions: [],
    };
    it('should set activeDrawing$ with the selectedDrawing$ from DrawingsFacade', () => {
      drawingsFacadeStub.selectedDrawing$ = of(drawing);
      const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
      let result: Drawing;
      service.activeDrawing$.subscribe((activeDrawing) => (result = activeDrawing));
      expect(result).toEqual(drawing);
    });
    it('should set allDocumentNames$ with the allDocumentNames$ from DrawingsFacade', () => {
      drawingsFacadeStub.allActiveDrawings$ = of([drawing]);
      modelsFacade.models$ = of([model3D]);
      const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);
      let expectedResult: { id: string; name: string }[] = [
        { id: '1', name: 'drawing 1' },
        { id: 'modelID', name: '3D Model File Name' },
      ];
      let result = service.getAllDocumentNames();
      expect(result).toEqual(expectedResult);
    });
  });

  it('should call showCreateViewDialog on GridViewsFacade when showCreateViewDialog is called', () => {
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);

    service.showCreateViewDialog(true);

    expect(mepGridViewsFacadeStub.showCreateViewDialog).toHaveBeenCalledWith(true);
  });

  it('should call loadSelectedViewGridConfig on GridViewsFacade when loadSelectedViewGridConfig is called', () => {
    const service: QuantityTakeoffFeatureStateService = TestBed.inject(QuantityTakeoffFeatureStateService);

    service.loadSelectedViewGridConfig();

    expect(mepGridViewsFacadeStub.loadSelectedViewGridConfig).toHaveBeenCalled();
  });
});
