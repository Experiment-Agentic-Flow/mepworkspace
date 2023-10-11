import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { LinePatternType, Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationPropertiesToUpdate,
  CrudOperation,
  DescriptionByTakeoffIds,
  MeasurementReportRequest,
  TakeOffIdsByDrawingId,
  UnlinkTakeoffId,
} from '@hcworkspace/shared/estimating/annotations/model';
import { LinePatternProvider } from '@hcworkspace/shared/estimating/annotations/util';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import {
  CanvasCommand,
  COMMAND,
  ToolStyle,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of, ReplaySubject, throwError } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { AnnotationsService } from '../services/annotations.service';
import { CanvasCommandBuilder } from '../services/canvas-command.builder';
import { DrawingCompareService } from '../services/drawing-compare.service';
import { MeasurementReportService } from '../services/measurement-report.service';
import * as AnnotationsActions from './annotations.actions';
import { AnnotationsEffects } from './annotations.effects';
import { AnnotationsFacade } from './annotations.facade';

describe('AnnotationEffects', () => {
  let actions$: Observable<any>;

  let annotationsService: AnnotationsService;
  let stateService: StateService;
  let toastService: MepToastService;
  let canvasCommandBuilder: CanvasCommandBuilder;
  let logsFacade: LogsFacade;
  let measurementReportService: MeasurementReportService;

  const drawingCompareService: DrawingCompareService = <any>{
    manuallyAlignDrawings(points: Array<{ key: string; value: number }>) {},
    automaticallyAlignDrawings(
      image1Url: string,
      image2Url: string,
      features: number,
      percent: number,
      baseMatrix: string = null
    ) {},
  };

  const annotationsFacade = {
    currentAnnotation$: of(<AnnotationGroup>{}),
    selectedAnnotationGroup$: of(),
  };

  const mockCancelRunCommand = <CanvasCommand>{
    id: 'id', // single use commands need a guid so we can remove them easily after execution
    type: TOOL_TYPE.simple,
    command: COMMAND.cancelRun,
    commandArgs: 'args',
    category: TOOL_CATEGORY.singleUseCommand,
    name: 'name',
    enabled: true,
  };
  const mockStyle: ToolStyle = {
    baseFill: '',
    baseStroke: '',
    baseVertexStroke: '',
    strokeWidth: 3,
    highlighterColor: '',
    highlighterWidth: 7,
    pointText: '',
    layerId: '',
    label: '',
    styleId: '',
    linePattern: LinePatternProvider.getLinePatternFromLinePatternType(LinePatternType.Solid),
  };

  const mockStartRunCommand = <CanvasCommand>{
    id: 'id', // single use commands need a guid so we can remove them easily after execution
    type: TOOL_TYPE.simple,
    command: COMMAND.changeTool,
    commandArgs: 'args',
    category: TOOL_CATEGORY.singleUseCommand,
    name: 'name',
    enabled: true,
    tool: { style: mockStyle },
  };

  const mockEndRunCommand = <CanvasCommand>{
    id: 'id', // single use commands need a guid so we can remove them easily after execution
    type: TOOL_TYPE.simple,
    command: COMMAND.endRun,
    commandArgs: 'args',
    category: TOOL_CATEGORY.singleUseCommand,
    name: 'name',
    enabled: true,
  };

  const drawingFacadeStub = {
    isDrawingSwapComplete$: of(),
    isDrawingSwapError$: of(),
  };

  const stylesFacadeStub = {
    companyStyles$: of(),
    activeStyle$: of({
      lineColor: 'linecolor',
      fillColor: 'fill color',
      strokeWidth: '1',
      pointStyle: 'circle',
      pointColor: 'red',
      pointSize: '3',
      highlighterColor: 'yellow',
      highlighterWidth: '3',
      pointText: '',
      id: '123',
    }),
  };

  const measurementReportServiceStub = {
    getMeasurementReportData(estimateId: string, estimateName: string, drawingIds: string[]) {},
  };

  beforeEach(() => {
    annotationsService = MockService(AnnotationsService);
    measurementReportService = MockService(MeasurementReportService);

    logsFacade = MockService(LogsFacade);
    spyOnAllFunctions(logsFacade);

    stateService = MockService(StateService);
    stateService.userId$ = of('');
    stateService.userName$ = of('');
    stateService.notifyActiveAnnotationsUpdated = () => {};
    spyOnAllFunctions(stateService);

    canvasCommandBuilder = MockService(CanvasCommandBuilder);

    toastService = MockService(MepToastService);
    spyOnAllFunctions(toastService);

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), TranslocoTestingModule],
      providers: [
        AnnotationsEffects,
        { provide: AnnotationsService, useFactory: () => annotationsService },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: MepToastService, useValue: toastService },
        { provide: CanvasCommandBuilder, useValue: canvasCommandBuilder },
        { provide: StateService, useValue: stateService },
        { provide: StylesFacade, useFactory: () => stylesFacadeStub },
        { provide: DrawingCompareService, useFactory: () => drawingCompareService },
        { provide: DrawingsFacade, useFactory: () => drawingFacadeStub },
        { provide: MeasurementReportService, useFactory: () => measurementReportServiceStub },
        provideMockActions(() => actions$),
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  it('should be created', () => {
    const annotationsEffects = TestBed.inject(AnnotationsEffects);
    expect(annotationsEffects).toBeTruthy();
  });

  describe('loadAnnotationsForDrawing$', () => {
    it('should call loadAnnotationsForDrawing and dispatch loadDrawingAnnotationsSuccess() action when service result is valid', () => {
      const annotationGroup: AnnotationGroup[] = [
        {
          id: 'id',
          drawingId: 'drawingId',
          estimateId: 'estimateId',
          estimateLineItemId: 'line-item-id',
          annotations: [
            <any>{
              id: 'id',
              linePattern: 'pattern',
              stroke: '',
              type: 'triangle',
              version: 1,
              left: 240.67,
              top: 115.68,
              width: 20,
              height: 20,
              fill: '#A51D25',
            },
          ],
        },
      ];

      actions$ = hot('a', { a: AnnotationsActions.loadDrawingAnnotations('drawingId') });

      annotationsService = TestBed.inject(AnnotationsService);

      const serviceSpy = spyOn(annotationsService, 'loadAnnotationsForDrawing').and.returnValue(of(annotationGroup));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.loadAnnotationsForDrawing$).toBeObservable(
        hot('a', { a: AnnotationsActions.loadDrawingAnnotationsSuccess(annotationGroup) })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call loadAnnotationsForDrawing() method and dispatch loadDrawingAnnotationsError when the service errors', () => {
      const annotationGroup: AnnotationGroup[] = <any>[
        {
          id: 'id',
          drawingId: 'drawingId',
          estimateId: 'estimateId',
          estimateLineItemId: 'line-item-id',
          measureType: 'count',
          annotations: [
            {
              id: 'id',
              linePattern: 'pattern',
              stroke: '',
              type: 'triangle',
              version: '1',
              left: '240.67',
              top: '115.68',
              width: 20,
              height: 20,
              fill: '#A51D25',
            },
          ],
        },
      ];

      actions$ = hot('a', { a: AnnotationsActions.loadDrawingAnnotations('drawingId') });
      annotationsService = TestBed.inject(AnnotationsService);

      const serviceSpy = spyOn(annotationsService, 'loadAnnotationsForDrawing').and.returnValue(
        throwError('Load annotations error')
      );
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.loadAnnotationsForDrawing$).toBeObservable(
        hot('a', { a: AnnotationsActions.loadDrawingAnnotationsError() })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('deleteAnnotationGroupByEstimateLineItemId$', () => {
    it('should call deleteAnnotationGroupByEstimateLineItemId and dispatch deleteAnnotationGroupByEstimateLineItemIdSuccess() action when service result is valid', () => {
      actions$ = hot('a', { a: AnnotationsActions.deleteAnnotationGroupByEstimateLineItemId('lineItemId') });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'deleteAnnotationGroupByEstimateLineItemId').and.returnValue(
        of(true)
      );

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.deleteAnnotationGroupByEstimateLineItemId$).toBeObservable(
        hot('a', { a: AnnotationsActions.deleteAnnotationGroupByEstimateLineItemIdSuccess('lineItemId') })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call deleteAnnotationGroupByEstimateLineItemId$ method and dispatch loadDrawingAnnotationsError when the service errors', () => {
      actions$ = hot('a', { a: AnnotationsActions.deleteAnnotationGroupByEstimateLineItemId('lineItemId') });
      annotationsService = TestBed.inject(AnnotationsService);

      const serviceSpy = spyOn(annotationsService, 'deleteAnnotationGroupByEstimateLineItemId').and.returnValue(
        throwError('Delete annotations error')
      );
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.deleteAnnotationGroupByEstimateLineItemId$).toBeObservable(
        hot('a', { a: AnnotationsActions.deleteAnnotationGroupByEstimateLineItemIdError() })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('deleteLinkedViewAnnotations$', () => {
    it('should call saveAnnotationGroups and dispatch deleteLinkedViewAnnotationsSuccess() action when service result is valid', () => {
      const annotationGroupSaveObjects = [
        {
          annotationGroup: {
            id: 'id1',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            measureType: null,
            annotations: [<any>{ id: 'test' }],
          },
          crudOperation: CrudOperation.delete,
        },
        {
          annotationGroup: {
            id: 'id2',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            measureType: null,
            annotations: [<any>{ id: 'test' }],
          },
          crudOperation: CrudOperation.delete,
        },
      ];
      actions$ = hot('a', { a: AnnotationsActions.deleteLinkedViewAnnotations(<any>annotationGroupSaveObjects) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(of(true));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.deleteLinkedViewAnnotations$).toBeObservable(
        hot('a', { a: AnnotationsActions.deleteLinkedViewAnnotationsSuccess(<any>annotationGroupSaveObjects) })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should call saveAnnotationGroups method and dispatch deleteLinkedViewAnnotationsError when the service errors', () => {
      const annotationGroupSaveObjects = [
        {
          annotationGroup: {
            id: 'id1',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            measureType: null,
            annotations: [<any>{ id: 'test' }],
          },
          crudOperation: CrudOperation.delete,
        },
        {
          annotationGroup: {
            id: 'id2',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            measureType: null,
            annotations: [<any>{ id: 'test' }],
          },
          crudOperation: CrudOperation.delete,
        },
      ];
      actions$ = hot('a', { a: AnnotationsActions.deleteLinkedViewAnnotations(<any>annotationGroupSaveObjects) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(
        throwError('Delete annotations error')
      );

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.deleteLinkedViewAnnotations$).toBeObservable(
        hot('a', { a: AnnotationsActions.deleteLinkedViewAnnotationsError() })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('saveLinkedViewAnnotations$', () => {
    it('should call saveAnnotationGroups() and dispatch saveLinkedViewAnnotationsSuccess$ action when succesfull', () => {
      const annotationGroupSaveObjects = [
        {
          annotationGroup: {
            id: 'id1',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            measureType: null,
            annotations: [<any>{ id: 'test' }],
          },
          crudOperation: CrudOperation.save,
        },
        {
          annotationGroup: {
            id: 'id2',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            measureType: null,
            annotations: [<any>{ id: 'test' }],
          },
          crudOperation: CrudOperation.save,
        },
      ];

      const expected = [
        {
          annotationGroup: { ...annotationGroupSaveObjects[0].annotationGroup, user: { id: '', name: '' } },
          crudOperation: CrudOperation.save,
        },
        {
          annotationGroup: { ...annotationGroupSaveObjects[1].annotationGroup, user: { id: '', name: '' } },
          crudOperation: CrudOperation.save,
        },
      ];

      actions$ = hot('a', { a: AnnotationsActions.saveLinkedViewAnnotations(<any>annotationGroupSaveObjects) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(of(null));
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.saveLinkedViewAnnotations$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveLinkedViewAnnotationsSuccess(<any>expected) })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected as AnnotationGroupSaveObject[]);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should add current user info to the annotation data if no user info is present', () => {
      const annotationGroupSaveObjects = [
        {
          annotationGroup: {
            id: 'id1',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            measureType: null,
            annotations: [<any>{ id: 'test' }],
          },
          crudOperation: CrudOperation.save,
        },
        {
          annotationGroup: {
            id: 'id2',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            measureType: null,
            annotations: [<any>{ id: 'test' }],
          },
          crudOperation: CrudOperation.save,
        },
      ];

      const expected = [
        {
          annotationGroup: { ...annotationGroupSaveObjects[0].annotationGroup, user: { id: 'abc42', name: 'weasley' } },
          crudOperation: CrudOperation.save,
        },
        {
          annotationGroup: { ...annotationGroupSaveObjects[1].annotationGroup, user: { id: 'abc42', name: 'weasley' } },
          crudOperation: CrudOperation.save,
        },
      ];

      stateService = TestBed.inject(StateService);
      stateService.userId$ = of('abc42');
      stateService.userName$ = of('weasley');

      actions$ = hot('a', { a: AnnotationsActions.saveLinkedViewAnnotations(<any>annotationGroupSaveObjects) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(of(null));
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.saveLinkedViewAnnotations$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveLinkedViewAnnotationsSuccess(<any>expected) })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected as AnnotationGroupSaveObject[]);
    });

    it('should NOT add current user info to the annotation data if user info is present', () => {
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
          actionType: ActionType.split,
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
          actionType: ActionType.split,
        },
      ];

      stateService = TestBed.inject(StateService);
      stateService.userId$ = of('abc42');
      stateService.userName$ = of('weasley');

      actions$ = hot('a', { a: AnnotationsActions.saveLinkedViewAnnotations(<any>annotationGroups) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(of(null));
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.saveLinkedViewAnnotations$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveLinkedViewAnnotationsSuccess(<any>annotationGroups) })
      );
      expect(serviceSpy).toHaveBeenCalledWith(annotationGroups);
    });

    it('should call saveAnnotationGroups() and dispatch saveLinkedViewAnnotationsError on error', () => {
      const expected = <any>[
        {
          annotationGroup: {
            id: 'test',
            user: { id: '', name: '' },
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
        {
          annotationGroup: {
            id: 'test1',
            user: { id: '', name: '' },
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
      ];

      actions$ = hot('a', { a: AnnotationsActions.saveLinkedViewAnnotations(expected) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(throwError('save error'));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.saveLinkedViewAnnotations$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveLinkedViewAnnotationsError() })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected as AnnotationGroupSaveObject[]);
    });
  });

  describe('saveAnnotationGroups$', () => {
    it('should call saveAnnotationGroups() and dispatch saveAnnotationGroupsSuccess action but not success toast when service result is valid', () => {
      const annotationGroupSaveObjects = [
        {
          annotationGroup: {
            id: 'id1',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            measureType: null,
            annotations: [<any>{ id: 'test' }],
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.addPoint,
        },
        {
          annotationGroup: {
            id: 'id2',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            measureType: null,
            annotations: [<any>{ id: 'test' }],
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.addPoint,
        },
      ];

      const expected = [
        {
          annotationGroup: { ...annotationGroupSaveObjects[0].annotationGroup, user: { id: '', name: '' } },
          crudOperation: CrudOperation.save,
          actionType: ActionType.addPoint,
        },
        {
          annotationGroup: { ...annotationGroupSaveObjects[1].annotationGroup, user: { id: '', name: '' } },
          crudOperation: CrudOperation.save,
          actionType: ActionType.addPoint,
        },
      ];

      actions$ = hot('a', { a: AnnotationsActions.saveAnnotationGroups(annotationGroupSaveObjects) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.saveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveAnnotationGroupsSuccess(<any>expected) })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
      expect(toastService.success).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.split.success');
      expect(toastService.success).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.merge.success');
    });

    it('should call saveAnnotationGroups() and dispatch saveAnnotationGroupsSuccess action but not success toast when service result is valid and payload is empty', () => {
      const annotationGroupSaveObjects = [];

      const expected = [];

      actions$ = hot('a', { a: AnnotationsActions.saveAnnotationGroups(annotationGroupSaveObjects) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.saveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveAnnotationGroupsSuccess(<any>expected) })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
      expect(toastService.success).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.split.success');
      expect(toastService.success).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.merge.success');
    });

    it('should add current user info to the annotation data if no user info is present', () => {
      const annotationGroupSaveObjects = [
        {
          annotationGroup: {
            id: 'id1',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            measureType: null,
            annotations: [<any>{ id: 'test' }],
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
        {
          annotationGroup: {
            id: 'id2',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            measureType: null,
            annotations: [<any>{ id: 'test' }],
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
      ];

      const expected = [
        {
          annotationGroup: { ...annotationGroupSaveObjects[0].annotationGroup, user: { id: 'abc42', name: 'weasley' } },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
        {
          annotationGroup: { ...annotationGroupSaveObjects[1].annotationGroup, user: { id: 'abc42', name: 'weasley' } },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
      ];

      stateService = TestBed.inject(StateService);
      stateService.userId$ = of('abc42');
      stateService.userName$ = of('weasley');

      actions$ = hot('a', { a: AnnotationsActions.saveAnnotationGroups(annotationGroupSaveObjects) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.saveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveAnnotationGroupsSuccess(<any>expected) })
      );
    });

    it('should NOT add current user info to the annotation data if user info is present', () => {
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
          actionType: ActionType.split,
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
          actionType: ActionType.split,
        },
      ];

      stateService = TestBed.inject(StateService);
      stateService.userId$ = of('abc42');
      stateService.userName$ = of('weasley');

      actions$ = hot('a', { a: AnnotationsActions.saveAnnotationGroups(annotationGroups) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.saveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveAnnotationGroupsSuccess(annotationGroups) })
      );
    });

    it('should call saveAnnotationGroups() and dispatch saveAnnotationGroupsError but not dispatch an error toast when the service errors', () => {
      const expected = <any>[
        {
          annotationGroup: {
            id: 'test',
            user: { id: '', name: '' },
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.addPoint,
        },
        {
          annotationGroup: {
            id: 'test1',
            user: { id: '', name: '' },
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.addPoint,
        },
      ];

      actions$ = hot('a', { a: AnnotationsActions.saveAnnotationGroups(expected) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(throwError('save error'));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.saveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveAnnotationGroupsError() })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(toastService.error).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.split.failure');
      expect(toastService.error).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.merge.failure');
    });

    it('should call saveAnnotationGroups() and dispatch saveAnnotationGroupsError but not dispatch an error toast when the service errors and payload length is 0', () => {
      const expected = <any>[];

      actions$ = hot('a', { a: AnnotationsActions.saveAnnotationGroups(expected) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(throwError('save error'));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.saveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveAnnotationGroupsError() })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(toastService.error).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.split.failure');
      expect(toastService.error).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.merge.failure');
    });
  });

  describe('splitSaveAnnotationGroups$', () => {
    it('should call saveAnnotationGroups() and dispatch splitSaveAnnotationGroupsSuccess action and success toast when service result is valid', () => {
      const annotationGroupSaveObjects = [
        {
          annotationGroup: {
            id: 'id1',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            measureType: null,
            annotations: [<any>{ id: 'test' }],
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
        {
          annotationGroup: {
            id: 'id2',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            measureType: null,
            annotations: [<any>{ id: 'test' }],
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
      ];

      const expected = [
        {
          annotationGroup: { ...annotationGroupSaveObjects[0].annotationGroup, user: { id: '', name: '' } },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
        {
          annotationGroup: { ...annotationGroupSaveObjects[1].annotationGroup, user: { id: '', name: '' } },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
      ];

      actions$ = hot('a', { a: AnnotationsActions.splitSaveAnnotationGroups(annotationGroupSaveObjects) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.splitSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.splitSaveAnnotationGroupsSuccess(<any>expected) })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
      expect(toastService.success).toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.split.success');
    });

    it('should call saveAnnotationGroups() and dispatch saveAnnotationGroupsSuccess action but not success toast when service result is valid and payload is empty', () => {
      const annotationGroupSaveObjects = [];

      const expected = [];

      actions$ = hot('a', { a: AnnotationsActions.splitSaveAnnotationGroups(annotationGroupSaveObjects) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.splitSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.splitSaveAnnotationGroupsSuccess(<any>expected) })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
      expect(toastService.success).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.split.success');
    });

    it('should add current user info to the annotation data if no user info is present', () => {
      const annotationGroupSaveObjects = [
        {
          annotationGroup: {
            id: 'id1',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            measureType: null,
            annotations: [<any>{ id: 'test' }],
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
        {
          annotationGroup: {
            id: 'id2',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            measureType: null,
            annotations: [<any>{ id: 'test' }],
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
      ];

      const expected = [
        {
          annotationGroup: { ...annotationGroupSaveObjects[0].annotationGroup, user: { id: 'abc42', name: 'weasley' } },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
        {
          annotationGroup: { ...annotationGroupSaveObjects[1].annotationGroup, user: { id: 'abc42', name: 'weasley' } },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
      ];

      stateService = TestBed.inject(StateService);
      stateService.userId$ = of('abc42');
      stateService.userName$ = of('weasley');

      actions$ = hot('a', { a: AnnotationsActions.splitSaveAnnotationGroups(annotationGroupSaveObjects) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.splitSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.splitSaveAnnotationGroupsSuccess(<any>expected) })
      );
    });

    it('should NOT add current user info to the annotation data if user info is present', () => {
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
          actionType: ActionType.split,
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
          actionType: ActionType.split,
        },
      ];

      stateService = TestBed.inject(StateService);
      stateService.userId$ = of('abc42');
      stateService.userName$ = of('weasley');

      actions$ = hot('a', { a: AnnotationsActions.splitSaveAnnotationGroups(annotationGroups) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.splitSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.splitSaveAnnotationGroupsSuccess(annotationGroups) })
      );
    });

    it('should call saveAnnotationGroups() and dispatch saveAnnotationGroupsError and dispatch an error toast when the service errors', () => {
      const expected = <any>[
        {
          annotationGroup: {
            id: 'test',
            user: { id: '', name: '' },
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
        {
          annotationGroup: {
            id: 'test1',
            user: { id: '', name: '' },
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
      ];

      actions$ = hot('a', { a: AnnotationsActions.splitSaveAnnotationGroups(expected) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(throwError('save error'));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.splitSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveAnnotationGroupsError() })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(toastService.error).toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.split.failure');
    });

    it('should call saveAnnotationGroups() and dispatch saveAnnotationGroupsError but not dispatch an error toast when the service errors and payload length is 0', () => {
      const expected = <any>[];

      actions$ = hot('a', { a: AnnotationsActions.splitSaveAnnotationGroups(expected) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(throwError('save error'));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.splitSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveAnnotationGroupsError() })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(toastService.error).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.split.failure');
      expect(toastService.error).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.merge.failure');
    });
  });

  describe('mergeSaveAnnotationGroups$', () => {
    it('should call saveAnnotationGroups() and dispatch mergeSaveAnnotationGroupsSuccess action and success toast when service result is valid', () => {
      const annotationGroupSaveObjects = [
        {
          annotationGroup: {
            id: 'id1',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            measureType: null,
            annotations: [<any>{ id: 'test' }],
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.merge,
        },
        {
          annotationGroup: {
            id: 'id2',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            measureType: null,
            annotations: [<any>{ id: 'test' }],
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.merge,
        },
      ];

      const expected = [
        {
          annotationGroup: { ...annotationGroupSaveObjects[0].annotationGroup, user: { id: '', name: '' } },
          crudOperation: CrudOperation.save,
          actionType: ActionType.merge,
        },
        {
          annotationGroup: { ...annotationGroupSaveObjects[1].annotationGroup, user: { id: '', name: '' } },
          crudOperation: CrudOperation.save,
          actionType: ActionType.merge,
        },
      ];

      actions$ = hot('a', { a: AnnotationsActions.mergeSaveAnnotationGroups(annotationGroupSaveObjects) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.mergeSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.mergeSaveAnnotationGroupsSuccess(<any>expected) })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
      expect(toastService.success).toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.merge.success');
    });

    it('should call saveAnnotationGroups() and dispatch mergeSaveAnnotationGroupsSuccess action but not success toast when service result is valid and payload is empty', () => {
      const annotationGroupSaveObjects = [];

      const expected = [];

      actions$ = hot('a', { a: AnnotationsActions.mergeSaveAnnotationGroups(annotationGroupSaveObjects) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.mergeSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.mergeSaveAnnotationGroupsSuccess(<any>expected) })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
      expect(toastService.success).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.split.success');
      expect(toastService.success).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.merge.success');
    });

    it('should add current user info to the annotation data if no user info is present', () => {
      const annotationGroupSaveObjects = [
        {
          annotationGroup: {
            id: 'id1',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            measureType: null,
            annotations: [<any>{ id: 'test' }],
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
        {
          annotationGroup: {
            id: 'id2',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            measureType: null,
            annotations: [<any>{ id: 'test' }],
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
      ];

      const expected = [
        {
          annotationGroup: { ...annotationGroupSaveObjects[0].annotationGroup, user: { id: 'abc42', name: 'weasley' } },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
        {
          annotationGroup: { ...annotationGroupSaveObjects[1].annotationGroup, user: { id: 'abc42', name: 'weasley' } },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
      ];

      stateService = TestBed.inject(StateService);
      stateService.userId$ = of('abc42');
      stateService.userName$ = of('weasley');

      actions$ = hot('a', { a: AnnotationsActions.mergeSaveAnnotationGroups(annotationGroupSaveObjects) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.mergeSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.mergeSaveAnnotationGroupsSuccess(<any>expected) })
      );
    });

    it('should NOT add current user info to the annotation data if user info is present', () => {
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
          actionType: ActionType.split,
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
          actionType: ActionType.split,
        },
      ];

      stateService = TestBed.inject(StateService);
      stateService.userId$ = of('abc42');
      stateService.userName$ = of('weasley');

      actions$ = hot('a', { a: AnnotationsActions.mergeSaveAnnotationGroups(annotationGroups) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.mergeSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.mergeSaveAnnotationGroupsSuccess(annotationGroups) })
      );
    });

    it('should call saveAnnotationGroups() and dispatch saveAnnotationGroupsError and dispatch an error toast when the service errors', () => {
      const expected = <any>[
        {
          annotationGroup: {
            id: 'test',
            user: { id: '', name: '' },
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.merge,
        },
        {
          annotationGroup: {
            id: 'test1',
            user: { id: '', name: '' },
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.merge,
        },
      ];

      actions$ = hot('a', { a: AnnotationsActions.mergeSaveAnnotationGroups(expected) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(throwError('save error'));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.mergeSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveAnnotationGroupsError() })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(toastService.error).toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.merge.failure');
    });

    it('should call saveAnnotationGroups() and dispatch saveAnnotationGroupsError but not dispatch an error toast when the service errors and payload length is 0', () => {
      const expected = <any>[];

      actions$ = hot('a', { a: AnnotationsActions.mergeSaveAnnotationGroups(expected) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(throwError('save error'));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.mergeSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveAnnotationGroupsError() })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(toastService.error).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.split.failure');
      expect(toastService.error).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.merge.failure');
    });
  });

  describe('saveNonTakeoffAnnotations$', () => {
    it('should call saveNonTakeoffAnnotationGroup() and dispatch saveNonTakeoffAnnotationsSuccess action when service result is valid', () => {
      const annotationGroup: AnnotationGroup = {
        id: 'id',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        annotations: [<any>{ id: 'test' }],
      };

      const expected = {
        ...annotationGroup,
        user: { id: '', name: '' },
      };

      actions$ = hot('a', { a: AnnotationsActions.saveNonTakeoffAnnotations(annotationGroup) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveNonTakeoffAnnotationGroup').and.returnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.saveNonTakeoffAnnotations$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveNonTakeoffAnnotationsSuccess(expected) })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should add current user info to the annotation data if no user info is present', () => {
      const annotationGroup: AnnotationGroup = {
        id: 'id',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        annotations: [<any>{ id: 'test' }],
      };

      const expected = {
        ...annotationGroup,
        user: {
          id: 'abc42',
          name: 'weasley',
        },
      };

      stateService = TestBed.inject(StateService);
      stateService.userId$ = of('abc42');
      stateService.userName$ = of('weasley');

      actions$ = hot('a', { a: AnnotationsActions.saveNonTakeoffAnnotations(annotationGroup) });
      annotationsService = TestBed.inject(AnnotationsService);
      spyOn(annotationsService, 'saveNonTakeoffAnnotationGroup').and.returnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.saveNonTakeoffAnnotations$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveNonTakeoffAnnotationsSuccess(expected) })
      );
    });

    it('should NOT add current user info to the annotation data if user info is present', () => {
      const annotationGroup: AnnotationGroup = {
        id: 'id',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        annotations: [<any>{ id: 'test' }],
        user: {
          id: 'def43',
          name: 'potter',
        },
      };

      stateService = TestBed.inject(StateService);
      stateService.userId$ = of('abc42');
      stateService.userName$ = of('weasley');

      actions$ = hot('a', { a: AnnotationsActions.saveNonTakeoffAnnotations(annotationGroup) });
      annotationsService = TestBed.inject(AnnotationsService);
      spyOn(annotationsService, 'saveNonTakeoffAnnotationGroup').and.returnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.saveNonTakeoffAnnotations$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveNonTakeoffAnnotationsSuccess(annotationGroup) })
      );
    });

    it('should call saveNonTakeoffAnnotationGroup() and dispatch saveNonTakeoffAnnotationsError when the service errors', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();

      const annotationGroup = <AnnotationGroup>{
        id: 'test',
        user: { id: '', name: '' },
      };

      annotationsService = TestBed.inject(AnnotationsService);
      annotationsService.saveNonTakeoffAnnotationGroup = jasmine
        .createSpy('saveNonTakeoffAnnotationGroup')
        .and.callFake(() => {
          return throwError('annotations-saved-failed');
        });

      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      let emittedAction;
      annotationsEffects.saveNonTakeoffAnnotations$.subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(AnnotationsActions.saveNonTakeoffAnnotations(annotationGroup));

      tick(8000);
      expect(toastService.error).toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.failedToSaveAnnotations');
      expect(emittedAction).toEqual(AnnotationsActions.saveNonTakeoffAnnotationsError());
    }));
  });

  describe('createAnnotationGroup$', () => {
    it('should start the current takeoff', () => {
      spyOn(canvasCommandBuilder, 'buildCommand').and.returnValue(of(mockStartRunCommand));
      actions$ = hot('-a-|', { a: AnnotationsActions.createAnnotationGroup({}) });

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.createAnnotationGroup$).toBeObservable(
        hot('-a-|', { a: AnnotationsActions.setActiveCanvasCommand(mockStartRunCommand) })
      );
    });
  });

  describe('cancelTakeoff$', () => {
    it('should cancel the current takeoff', () => {
      spyOn(canvasCommandBuilder, 'buildCommand').and.returnValue(of(mockCancelRunCommand));
      actions$ = hot('-a-|', { a: AnnotationsActions.cancelTakeoff() });

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.cancelTakeoff$).toBeObservable(
        hot('-a-|', { a: AnnotationsActions.setActiveCanvasCommand(mockCancelRunCommand) })
      );
    });
  });

  describe('resetTakeoff$', () => {
    it('should reset the current takeoff', () => {
      spyOn(canvasCommandBuilder, 'buildCommand').and.returnValue(of(mockCancelRunCommand));
      actions$ = hot('-a-|', { a: AnnotationsActions.resetCurrentTakeoff() });

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.resetCurrentTakeoff$).toBeObservable(
        hot('-a-|', { a: AnnotationsActions.setActiveCanvasCommand(mockCancelRunCommand) })
      );
    });
  });

  describe('endRun$', () => {
    it('should dispatch end run command upon save annotation success', () => {
      spyOn(canvasCommandBuilder, 'buildCommand').and.returnValue(of(mockEndRunCommand));
      actions$ = hot('-a-|', { a: AnnotationsActions.saveAnnotationGroupSuccess(<AnnotationGroup>{}) });

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.endRun$).toBeObservable(
        hot('-a-|', { a: AnnotationsActions.setActiveCanvasCommand(mockEndRunCommand) })
      );
    });
  });

  describe('updateAnnotationGroup$', () => {
    it('should call saveAnnotationGroup() and dispatch updateAnnotationGroupSuccess action when service result is valid', () => {
      const annotationGroup: AnnotationGroup = {
        id: 'id',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        annotations: <any>[{ id: 'test' }],
      };

      const expected = {
        ...annotationGroup,
        user: { id: '', name: '' },
      };

      actions$ = hot('a', { a: AnnotationsActions.updateAnnotationGroup(annotationGroup) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroup').and.returnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.updateAnnotationGroup$).toBeObservable(
        hot('a', { a: AnnotationsActions.updateAnnotationGroupSuccess(expected) })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should add current user info to the annotation data if no user info is present', () => {
      const annotationGroup: AnnotationGroup = {
        id: 'id',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        annotations: [<any>{ id: 'test' }],
      };

      const expected = {
        ...annotationGroup,
        user: {
          id: 'abc42',
          name: 'weasley',
        },
      };

      stateService = TestBed.inject(StateService);
      stateService.userId$ = of('abc42');
      stateService.userName$ = of('weasley');

      actions$ = hot('a', { a: AnnotationsActions.updateAnnotationGroup(annotationGroup) });
      annotationsService = TestBed.inject(AnnotationsService);
      spyOn(annotationsService, 'saveAnnotationGroup').and.returnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.updateAnnotationGroup$).toBeObservable(
        hot('a', { a: AnnotationsActions.updateAnnotationGroupSuccess(expected) })
      );
    });

    it('should NOT add current user info to the annotation data if user info is present', () => {
      const annotationGroup: AnnotationGroup = {
        id: 'id',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        annotations: [<any>{ id: 'test' }],
        user: {
          id: 'def43',
          name: 'potter',
        },
      };

      stateService = TestBed.inject(StateService);
      stateService.userId$ = of('abc42');
      stateService.userName$ = of('weasley');

      actions$ = hot('a', { a: AnnotationsActions.updateAnnotationGroup(annotationGroup) });
      annotationsService = TestBed.inject(AnnotationsService);
      spyOn(annotationsService, 'saveAnnotationGroup').and.returnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.updateAnnotationGroup$).toBeObservable(
        hot('a', { a: AnnotationsActions.updateAnnotationGroupSuccess(annotationGroup) })
      );
    });

    it('should call saveAnnotationGroup() and dispatch annotationsError when the service errors', () => {
      const expected = <any>{
        id: 'test',
        user: { id: '', name: '' },
      };

      actions$ = hot('a', { a: AnnotationsActions.updateAnnotationGroup(expected) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroup').and.returnValue(throwError('save error'));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.updateAnnotationGroup$).toBeObservable(
        hot('a', { a: AnnotationsActions.annotationsError() })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
    });
  });

  describe('updateLinkedViewAnnotation$', () => {
    it('should call updateLinkedViewAnnotation() and dispatch updateLinkedViewAnnotationSuccess action when service result is valid', () => {
      const annotationGroup: AnnotationGroup = {
        id: '12345',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        annotations: <any>[{ id: 'test' }],
      };

      const viewport = {
        a: 1.5,
        b: 0,
        c: 0,
        d: 1.5,
        tx: 259.43,
        ty: -1456.78,
      };

      const expected = <any>[{ id: '12345' }, { id: '6789' }];

      actions$ = hot('a', { a: AnnotationsActions.updateLinkedViewAnnotation(annotationGroup, viewport) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'updateLinkedViewAnnotation').and.returnValue(
        of(<any>[{ id: '12345' }, { id: '6789' }])
      );

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.updateLinkedViewAnnotation$).toBeObservable(
        hot('a', { a: AnnotationsActions.updateLinkedViewAnnotationSuccess(expected) })
      );
      expect(serviceSpy).toHaveBeenCalledWith(annotationGroup, viewport);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should add current user info to the annotation data if no user info is present', () => {
      const annotationGroup: AnnotationGroup = {
        id: 'id',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        annotations: [<any>{ id: 'test' }],
      };

      const viewport = {
        a: 1.5,
        b: 0,
        c: 0,
        d: 1.5,
        tx: 259.43,
        ty: -1456.78,
      };

      const expectedAnnotation = {
        ...annotationGroup,
        user: {
          id: 'abc42',
          name: 'weasley',
        },
      };

      stateService = TestBed.inject(StateService);
      stateService.userId$ = of('abc42');
      stateService.userName$ = of('weasley');

      actions$ = hot('a', { a: AnnotationsActions.updateLinkedViewAnnotation(annotationGroup, viewport) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'updateLinkedViewAnnotation').and.returnValue(
        of(<any>[{ id: '12345' }, { id: '6789' }])
      );

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.updateLinkedViewAnnotation$).toBeObservable(
        hot('a', { a: AnnotationsActions.updateLinkedViewAnnotationSuccess(<any>[{ id: '12345' }, { id: '6789' }]) })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expectedAnnotation, viewport);
    });

    it('should NOT add current user info to the annotation data if user info is present', () => {
      const annotationGroup: AnnotationGroup = {
        id: 'id',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        annotations: [<any>{ id: 'test' }],
      };

      const viewport = {
        a: 1.5,
        b: 0,
        c: 0,
        d: 1.5,
        tx: 259.43,
        ty: -1456.78,
      };

      stateService = TestBed.inject(StateService);
      stateService.userId$ = of('abc42');
      stateService.userName$ = of('weasley');

      actions$ = hot('a', { a: AnnotationsActions.updateLinkedViewAnnotation(annotationGroup, viewport) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'updateLinkedViewAnnotation').and.returnValue(
        of(<any>[{ id: '12345' }, { id: '6789' }])
      );

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.updateLinkedViewAnnotation$).toBeObservable(
        hot('a', { a: AnnotationsActions.updateLinkedViewAnnotationSuccess(<any>[{ id: '12345' }, { id: '6789' }]) })
      );
      expect(serviceSpy).toHaveBeenCalledWith(annotationGroup, viewport);
    });

    it('should call updateLinkedViewAnnotation() and dispatch updateLinkedViewAnnotationError when the service errors', () => {
      const annotationGroup: AnnotationGroup = {
        id: '12345',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        annotations: <any>[{ id: 'test' }],
      };

      const viewport = {
        a: 1.5,
        b: 0,
        c: 0,
        d: 1.5,
        tx: 259.43,
        ty: -1456.78,
      };

      actions$ = hot('a', { a: AnnotationsActions.updateLinkedViewAnnotation(annotationGroup, viewport) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'updateLinkedViewAnnotation').and.returnValue(
        throwError('save error')
      );

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.updateLinkedViewAnnotation$).toBeObservable(
        hot('a', { a: AnnotationsActions.updateLinkedViewAnnotationError() })
      );
      expect(serviceSpy).toHaveBeenCalledWith(annotationGroup, viewport);
    });
  });

  describe('deleteAnnotationGroupById$', () => {
    it('should call deleteAnnotationGroupById() and dispatch deleteAnnotationGroupByIdSuccess action when service result is valid', () => {
      actions$ = hot('a', { a: AnnotationsActions.deleteAnnotationGroupById('groupid_489783') });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'deleteAnnotationGroupById').and.returnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      const stateService = TestBed.inject(StateService);

      expect(annotationsEffects.deleteAnnotationGroupById$).toBeObservable(
        hot('a', { a: AnnotationsActions.deleteAnnotationGroupByIdSuccess('groupid_489783') })
      );
      expect(serviceSpy).toHaveBeenCalledWith('groupid_489783');
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should display a successful toast message when service result is valid', () => {
      actions$ = hot('a', { a: AnnotationsActions.deleteAnnotationGroupById('successtest') });
      annotationsService = TestBed.inject(AnnotationsService);
      const translocoService = TestBed.inject(TranslocoService);
      const serviceSpy = spyOn(annotationsService, 'deleteAnnotationGroupById').and.returnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.deleteAnnotationGroupById$).toBeObservable(
        hot('a', { a: AnnotationsActions.deleteAnnotationGroupByIdSuccess('successtest') })
      );
      expect(toastService.success).toHaveBeenCalledWith(
        translocoService.translate('estimateTakeoff.deleteItem.successDeleteGeneric'),
        'success'
      );
    });

    it('should call deleteAnnotationGroupById() and dispatch deleteAnnotationGroupByIdError when the service errors', () => {
      const annotationGroupId = 'test';
      actions$ = hot('a', { a: AnnotationsActions.deleteAnnotationGroupById(annotationGroupId) });
      annotationsService = TestBed.inject(AnnotationsService);

      const serviceSpy = spyOn(annotationsService, 'deleteAnnotationGroupById').and.returnValue(
        throwError('save error')
      );

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.deleteAnnotationGroupById$).toBeObservable(
        hot('a', { a: AnnotationsActions.deleteAnnotationGroupByIdError(annotationGroupId) })
      );
      expect(serviceSpy).toHaveBeenCalledWith('test');
      expect(toastService.error).toHaveBeenCalled();
    });

    it('should display an error toast message when the service errors', () => {
      const annotationGroupId = 'errortest';
      actions$ = hot('a', { a: AnnotationsActions.deleteAnnotationGroupById(annotationGroupId) });
      annotationsService = TestBed.inject(AnnotationsService);
      const translocoService = TestBed.inject(TranslocoService);
      const serviceSpy = spyOn(annotationsService, 'deleteAnnotationGroupById').and.returnValue(
        throwError('save error')
      );

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.deleteAnnotationGroupById$).toBeObservable(
        hot('a', { a: AnnotationsActions.deleteAnnotationGroupByIdError(annotationGroupId) })
      );
      expect(toastService.error).toHaveBeenCalledWith(
        translocoService.translate('estimateTakeoff.deleteItem.failureDelete'),
        'error'
      );
    });
  });

  describe('updateAnnotationsForScaleChange$', () => {
    it('should call updateAnnotationsOnScaleChange() and dispatch updateAnnotationScaleSuccess action when service result is valid', () => {
      const mockDrawingId = 'drawing-id';
      const mockMultiplier = 0.5;

      actions$ = hot('a', { a: AnnotationsActions.updateAnnotationScale(mockDrawingId, mockMultiplier) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'updateAnnotationsOnScaleChange').and.returnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.updateAnnotationsForScaleChange$).toBeObservable(
        hot('a', { a: AnnotationsActions.updateAnnotationScaleSuccess(mockDrawingId, mockMultiplier) })
      );
      expect(serviceSpy).toHaveBeenCalledWith(mockDrawingId, mockMultiplier);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should call updateAnnotationsOnScaleChange() and dispatch updateAnnotationScaleFailure when the service errors', () => {
      const mockDrawingId = 'drawing-id';
      const mockMultiplier = 0.5;

      actions$ = hot('a', { a: AnnotationsActions.updateAnnotationScale(mockDrawingId, mockMultiplier) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'updateAnnotationsOnScaleChange').and.returnValue(
        throwError('update error')
      );

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.updateAnnotationsForScaleChange$).toBeObservable(
        hot('a', { a: AnnotationsActions.updateAnnotationScaleFailure({ message: null }) })
      );
      expect(serviceSpy).toHaveBeenCalledWith(mockDrawingId, mockMultiplier);
      expect(toastService.error).toHaveBeenCalled();
      expect(stateService.notifyActiveAnnotationsUpdated).not.toHaveBeenCalled();
    });
  });

  describe('updateAnnotationsScaleSuccess$', () => {
    it('should dispatch loadDrawingAnnotations action when updateAnnotationScaleSuccess', () => {
      const mockDrawingId = 'drawing-id';

      actions$ = hot('a', { a: AnnotationsActions.updateAnnotationScaleSuccess(mockDrawingId, 2) });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.updateAnnotationsScaleSuccess$).toBeObservable(
        hot('a', { a: AnnotationsActions.loadDrawingAnnotations(mockDrawingId) })
      );
    });
  });

  describe('updateAnnotationProperties$', () => {
    it('should dispatch setActiveCanvasCommand to updateAnnotationProperties', () => {
      spyOn(canvasCommandBuilder, 'buildSimpleCommand').and.callFake((commandName, commandArgs) => ({
        category: TOOL_CATEGORY.commands,
        type: TOOL_TYPE.custom,
        name: commandName,
        commandArgs,
      }));

      actions$ = hot('a', {
        a: AnnotationsActions.updateAnnotationProperties({
          groupId: 'test-group-id',
          radius: 7,
        }),
      });

      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.updateAnnotationProperties$).toBeObservable(
        hot('a', {
          a: AnnotationsActions.setActiveCanvasCommand({
            category: TOOL_CATEGORY.commands,
            type: TOOL_TYPE.custom,
            name: COMMAND.updateAnnotationProperties,
            commandArgs: {
              groupId: 'test-group-id',
              radius: 7,
            },
            executeImmediately: true,
          }),
        })
      );
    });
  });

  describe('annotationStyleChanged$', () => {
    it('should dispatch updateAnnotationProperties', () => {
      const annotationFacade = TestBed.inject(AnnotationsFacade);
      const stylesFacade = TestBed.inject(StylesFacade);
      const mockStyle = {
        id: 'style1',
        fillColor: 'test-fill-color',
        lineColor: 'test-line-color',
        linePattern: 0,
        opacity: 0.5,
        pointColor: 'test-point-color',
        pointSize: 7,
        pointStyle: 'test-point-style',
        pointText: 'this is point text',
        strokeWidth: 3,
        symbolPointId: 'test-symbol-point-id',
        transparency: 50,
      } as Style;
      stylesFacade.jobStyles$ = of([mockStyle]);
      annotationFacade.selectedAnnotationGroup$ = of({ id: 'test-group-id' } as AnnotationGroup);

      actions$ = hot('a', { a: AnnotationsActions.annotationJobStyleChanged('style1') });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const expectedPropertiesToUpdate: AnnotationPropertiesToUpdate = {
        baseFill: 'test-fill-color',
        baseStroke: 'test-line-color',
        baseStrokeDashArray: null,
        baseVertexStroke: 'test-point-color',
        circleStyle: 'test-point-style',
        groupId: 'test-group-id',
        opacity: 0.5,
        pointText: 'this is point text',
        radius: 7,
        strokeWidth: 3,
        styleId: 'style1',
        symbolPointId: 'test-symbol-point-id',
      };
      expect(annotationsEffects.annotationJobStyleChanged$).toBeObservable(
        hot('a', { a: AnnotationsActions.updateAnnotationProperties(expectedPropertiesToUpdate) })
      );
    });

    it('should do nothing if no annotation group was selected', () => {
      const annotationFacade = TestBed.inject(AnnotationsFacade);
      const stylesFacade = TestBed.inject(StylesFacade);
      const mockStyle = {
        id: 'style1',
        fillColor: 'test-fill-color',
        lineColor: 'test-line-color',
        linePattern: 0,
        opacity: 0.5,
        pointColor: 'test-point-color',
        pointSize: 7,
        pointStyle: 'test-point-style',
        pointText: 'this is point text',
        strokeWidth: 3,
        symbolPointId: 'test-symbol-point-id',
        transparency: 50,
      } as Style;
      stylesFacade.jobStyles$ = of([mockStyle]);
      annotationFacade.selectedAnnotationGroup$ = of(undefined);

      actions$ = hot('a', { a: AnnotationsActions.annotationJobStyleChanged('style1') });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.annotationJobStyleChanged$).toBeObservable(hot('-', {}));
    });
  });

  describe('annotationWorkspaceLabelChanged$', () => {
    it('should dispatch setActiveCanvasCommand action', () => {
      const annotationFacade = TestBed.inject(AnnotationsFacade);
      const label = 'workspace test';

      const mockCommand = <any>{
        command: 'updateObjectLabel',
        commandArgs: {
          groupId: 'group-id',
          label: label,
        },
        executeImmediately: true,
      };

      annotationFacade.selectedAnnotationGroup$ = of(<any>{ id: 'group-id' });
      spyOn(canvasCommandBuilder, 'buildSimpleCommand').and.returnValue(mockCommand);
      actions$ = hot('a', { a: AnnotationsActions.annotationWorkspaceLabelChanged(label) });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.annotationWorkspaceLabelChanged$).toBeObservable(
        hot('a', {
          a: AnnotationsActions.setActiveCanvasCommand(mockCommand),
        })
      );
    });
  });

  describe('annotationWorkspaceDetailScaleChanged$', () => {
    it('should dispatch setActiveCanvasCommand action', () => {
      const annotationFacade = TestBed.inject(AnnotationsFacade);
      const detailScale = <Scale>{ id: '1', name: '1: 100' };

      const mockCommand = <any>{
        command: 'updateObjectDetailScale',
        commandArgs: {
          groupId: 'group-id',
          detailScale: detailScale,
        },
        executeImmediately: true,
      };

      annotationFacade.selectedAnnotationGroup$ = of(<any>{ id: 'group-id' });
      spyOn(canvasCommandBuilder, 'buildSimpleCommand').and.returnValue(mockCommand);
      actions$ = hot('a', { a: AnnotationsActions.annotationWorkspaceDetailScaleChanged(detailScale) });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.annotationWorkspaceDetailScaleChanged$).toBeObservable(
        hot('a', {
          a: AnnotationsActions.setActiveCanvasCommand(mockCommand),
        })
      );
    });
  });

  describe('annotationNoteTextChanged$', () => {
    it('should dispatch setActiveCanvasCommand action', () => {
      const annotationFacade = TestBed.inject(AnnotationsFacade);
      const text = 'test';

      const mockCommand = <any>{
        command: 'updateObjectLabel',
        commandArgs: {
          groupId: 'group-id',
          text: text,
        },
        executeImmediately: true,
      };

      annotationFacade.selectedAnnotationGroup$ = of(<any>{ id: 'group-id' });
      spyOn(canvasCommandBuilder, 'buildSimpleCommand').and.returnValue(mockCommand);
      actions$ = hot('a', { a: AnnotationsActions.annotationNoteTextChanged(text) });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.annotationNoteTextChanged$).toBeObservable(
        hot('a', {
          a: AnnotationsActions.setActiveCanvasCommand(mockCommand),
        })
      );
    });
    it('should dispatch action when selectedAnnotationGroup is null', () => {
      const annotationFacade = TestBed.inject(AnnotationsFacade);
      const text = 'test';

      const mockCommand = <any>{
        command: 'updateObjectLabel',
        commandArgs: {
          groupId: null,
          text: text,
        },
        executeImmediately: true,
      };

      annotationFacade.selectedAnnotationGroup$ = of(null);
      spyOn(canvasCommandBuilder, 'buildSimpleCommand').and.returnValue(mockCommand);
      actions$ = hot('a', { a: AnnotationsActions.annotationNoteTextChanged(text) });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.annotationNoteTextChanged$).toBeObservable(
        hot('a', {
          a: AnnotationsActions.setActiveCanvasCommand(mockCommand),
        })
      );
    });
  });

  describe('annotationPointTextChanged$', () => {
    it('should dispatch setActiveCanvasCommand action', () => {
      const annotationFacade = TestBed.inject(AnnotationsFacade);
      const text = 'test';
      const selectedAnnotationIds = ['test-1', 'test-2'];
      const mockCommand = <any>{
        command: 'updateObjectPointText',
        commandArgs: {
          groupId: 'group-id',
          pointText: text,
          selectedAnnotationIds,
        },
        executeImmediately: true,
      };

      annotationFacade.selectedAnnotationGroup$ = of(<any>{ id: 'group-id' });
      annotationFacade.selectedAnnotationIds$ = of(<any>selectedAnnotationIds);
      spyOn(canvasCommandBuilder, 'buildSimpleCommand').and.returnValue(mockCommand);
      actions$ = hot('a', { a: AnnotationsActions.annotationPointTextChanged(text) });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.annotationPointTextChanged$).toBeObservable(
        hot('a', {
          a: AnnotationsActions.setActiveCanvasCommand(mockCommand),
        })
      );
    });
    it('should dispatch action when selectedAnnotationGroup is null', () => {
      const annotationFacade = TestBed.inject(AnnotationsFacade);
      const text = 'test';
      const selectedAnnotationIds = ['test-1', 'test-2'];
      const mockCommand = <any>{
        command: 'updateObjectPointText',
        commandArgs: {
          groupId: 'group-id',
          pointText: text,
          selectedAnnotationIds,
        },
        executeImmediately: true,
      };

      annotationFacade.selectedAnnotationGroup$ = of(null);
      annotationFacade.selectedAnnotationIds$ = of(<any>selectedAnnotationIds);
      spyOn(canvasCommandBuilder, 'buildSimpleCommand').and.returnValue(mockCommand);
      actions$ = hot('a', { a: AnnotationsActions.annotationPointTextChanged(text) });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.annotationPointTextChanged$).toBeObservable(
        hot('a', {
          a: AnnotationsActions.setActiveCanvasCommand(mockCommand),
        })
      );
    });
  });

  describe('includeInCountChanged$', () => {
    it('should dispatch setActiveCanvasCommand action', () => {
      const annotationFacade = TestBed.inject(AnnotationsFacade);
      const mockCommand = <any>{
        command: 'updateObjectCountById',
        commandArgs: {
          groupId: 'group1',
          counted: true,
          id: 'test-1',
        },
        executeImmediately: true,
      };
      annotationFacade.selectedAnnotationId$ = of('test-1');
      annotationFacade.selectedAnnotationGroup$ = of(<any>{ id: 'group-id' });
      spyOn(canvasCommandBuilder, 'buildSimpleCommand').and.returnValue(mockCommand);
      actions$ = hot('a', { a: AnnotationsActions.includeInCount(true) });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.includeInCountChanged$).toBeObservable(
        hot('a', { a: AnnotationsActions.setActiveCanvasCommand(mockCommand) })
      );
    });
  });

  describe('includeInLengthChanged$', () => {
    it('should dispatch setActiveCanvasCommand action', () => {
      const annotationFacade = TestBed.inject(AnnotationsFacade);
      const mockCommand = <any>{
        command: 'updateObjectLengthById',
        commandArgs: {
          groupId: 'group1',
          counted: true,
          id: 'test-1',
        },
        executeImmediately: true,
      };
      annotationFacade.selectedAnnotationId$ = of('test-1');
      annotationFacade.selectedAnnotationGroup$ = of(<any>{ id: 'group-id' });
      spyOn(canvasCommandBuilder, 'buildSimpleCommand').and.returnValue(mockCommand);
      actions$ = hot('a', { a: AnnotationsActions.includeInLength(true) });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.includeInLengthChanged$).toBeObservable(
        hot('a', { a: AnnotationsActions.setActiveCanvasCommand(mockCommand) })
      );
    });
  });

  describe('annotationLayerChanged$', () => {
    it('should dispatch setActiveCanvasCommand action', () => {
      const canvasCommandBuilder = TestBed.inject(CanvasCommandBuilder);
      const annotationFacade = TestBed.inject(AnnotationsFacade);
      annotationFacade.selectedAnnotationGroup$ = of(<any>{
        id: 'group-id',
        annotations: [{ linkedView: { id: '123' } }],
      });

      const mockCommand = <any>{
        command: 'updateObjectLayer',
        commandArgs: {
          groupId: 'group-id',
          layerId: 'new_layer_id',
          linkedView: { id: '123' },
        },
        executeImmediately: true,
      };

      spyOn(canvasCommandBuilder, 'buildSimpleCommand').and.returnValue(mockCommand);
      actions$ = hot('a', { a: AnnotationsActions.annotationLayerChanged('new_layer_id') });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.annotationLayerChanged$).toBeObservable(
        hot('a', { a: AnnotationsActions.setActiveCanvasCommand(mockCommand) })
      );
      expect(canvasCommandBuilder.buildSimpleCommand).toHaveBeenCalledWith(
        COMMAND.updateObjectLayer,
        jasmine.objectContaining(mockCommand.commandArgs)
      );
    });

    it('should set linkedView to undefined if annotations is empty', () => {
      const canvasCommandBuilder = TestBed.inject(CanvasCommandBuilder);
      const annotationFacade = TestBed.inject(AnnotationsFacade);
      annotationFacade.selectedAnnotationGroup$ = of(<any>{ id: 'group-id', annotations: [] });

      const mockCommand = <any>{
        command: 'updateObjectLayer',
        commandArgs: {
          groupId: 'group-id',
          layerId: 'new_layer_id',
          linkedView: undefined,
        },
        executeImmediately: true,
      };

      spyOn(canvasCommandBuilder, 'buildSimpleCommand').and.returnValue(mockCommand);
      actions$ = hot('a', { a: AnnotationsActions.annotationLayerChanged('new_layer_id') });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.annotationLayerChanged$).toBeObservable(
        hot('a', { a: AnnotationsActions.setActiveCanvasCommand(mockCommand) })
      );
      expect(canvasCommandBuilder.buildSimpleCommand).toHaveBeenCalledWith(
        COMMAND.updateObjectLayer,
        jasmine.objectContaining(mockCommand.commandArgs)
      );
    });
  });

  describe('annotationAdderElevationValueChanged$', () => {
    it('should dispatch setActiveCanvasCommand action', () => {
      const annotationFacade = TestBed.inject(AnnotationsFacade);
      const mockCommand = <any>{
        command: 'updateObjectAdderElevationValue',
        commandArgs: {
          groupId: 'group1',
          selectedAnnotationIds: ['sa1'],
          adderElevationValue: 12,
          isAdder: true,
        },
        executeImmediately: true,
      };
      annotationFacade.selectedAnnotationGroup$ = of(<any>{ id: 'group-id' });
      annotationFacade.selectedAnnotationIds$ = of(['sa1']);
      spyOn(canvasCommandBuilder, 'buildSimpleCommand').and.returnValue(mockCommand);
      actions$ = hot('a', { a: AnnotationsActions.annotationAdderElevationValueChanged(12, 'adder') });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.annotationAdderElevationValueChanged$).toBeObservable(
        hot('a', { a: AnnotationsActions.setActiveCanvasCommand(mockCommand) })
      );
    });
  });

  describe('setAnnotationsVisibilityByTakeoffId$', () => {
    it('should dispatch setAnnotationsVisibilityByTakeoffIdSuccess action on success', () => {
      const takeOffIdsByDrawingId: TakeOffIdsByDrawingId[] = [
        {
          drawingId: 'drawingId1',
          takeoffIds: ['takeoffId1', 'takeoffId2'],
        },
        {
          drawingId: 'drawingId2',
          takeoffIds: ['takeoffId11', 'takeoffId21'],
        },
      ];

      const payload = {
        takeOffIdsByDrawingIds: takeOffIdsByDrawingId,
        isVisible: false,
      };

      const expectedTakeOffIdsByDrawingId: TakeOffIdsByDrawingId[] = [
        {
          drawingId: 'drawingId1',
          takeoffIds: ['takeoffId1', 'takeoffId2'],
        },
      ];

      const expectedPayload = {
        takeOffIdsByDrawingIds: expectedTakeOffIdsByDrawingId,
        isVisible: false,
      };

      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'setAnnotationsVisibilityByTakeoffId').and.returnValue(
        of(expectedTakeOffIdsByDrawingId)
      );

      actions$ = hot('a', { a: AnnotationsActions.setAnnotationsVisibilityByTakeoffId(payload) });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.setAnnotationsVisibilityByTakeoffId$).toBeObservable(
        hot('a', { a: AnnotationsActions.setAnnotationsVisibilityByTakeoffIdSuccess(expectedPayload) })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should dispatch setAnnotationsVisibilityByTakeoffIdError action on failure', () => {
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'setAnnotationsVisibilityByTakeoffId').and.returnValue(
        throwError('error')
      );
      const takeOffIdsByDrawingIds: TakeOffIdsByDrawingId[] = [
        {
          drawingId: 'drawingId',
          takeoffIds: ['takeoffId1', 'takeoffId2'],
        },
      ];
      const payload = {
        takeOffIdsByDrawingIds: takeOffIdsByDrawingIds,
        isVisible: false,
      };
      actions$ = hot('a', { a: AnnotationsActions.setAnnotationsVisibilityByTakeoffId(payload) });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.setAnnotationsVisibilityByTakeoffId$).toBeObservable(
        hot('a', { a: AnnotationsActions.setAnnotationsVisibilityByTakeoffIdError() })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.failedSoftDeleteAnnotations');
    });
  });

  describe('setAnnotationsVisibilityByGroupIds$', () => {
    it('should dispatch setAnnotationsVisibilityByGroupIdsSuccess action on success', () => {
      const groupIds: string[] = ['groupId1', 'groupId2'];

      const payload = {
        groupIds: groupIds,
        isVisible: false,
      };

      const expectedGroupIds: string[] = ['groupId1'];

      const expectedPayload = {
        groupIds: expectedGroupIds,
        isVisible: false,
      };

      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'setAnnotationsVisibilityByGroupIds').and.returnValue(
        of(expectedGroupIds)
      );

      actions$ = hot('a', { a: AnnotationsActions.setAnnotationsVisibilityByGroupIds(payload) });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.setAnnotationsVisibilityByGroupIds$).toBeObservable(
        hot('a', { a: AnnotationsActions.setAnnotationsVisibilityByGroupIdsSuccess(expectedPayload) })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should dispatch setAnnotationsVisibilityByGroupIdsError action on failure', () => {
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'setAnnotationsVisibilityByGroupIds').and.returnValue(
        throwError('error')
      );
      const groupIds: string[] = ['groupId1', 'groupId2'];
      const payload = {
        groupIds: groupIds,
        isVisible: false,
      };
      actions$ = hot('a', { a: AnnotationsActions.setAnnotationsVisibilityByGroupIds(payload) });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.setAnnotationsVisibilityByGroupIds$).toBeObservable(
        hot('a', { a: AnnotationsActions.setAnnotationsVisibilityByGroupIdsError() })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.failedSoftDeleteAnnotations');
    });
  });

  describe('manualAlignDrawings$', () => {
    it('should dispatch manuallyAlignDrawingsSuccess action on manuallyAlignDrawings success', () => {
      const drawingCompareService = TestBed.inject(DrawingCompareService);
      const serviceSpy = spyOn(drawingCompareService, 'manuallyAlignDrawings').and.returnValue(
        of(<any>[1, 2, 3, 4, 5, 6])
      );

      actions$ = hot('a', { a: AnnotationsActions.manuallyAlignDrawings(<any>[5, 6, 7, 8]) });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.manualAlignDrawings$).toBeObservable(
        hot('a', { a: AnnotationsActions.manuallyAlignDrawingsSuccess(<any>[1, 2, 3, 4, 5, 6]) })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should show an error toast and dispatch manuallyAlignDrawingsError action on manuallyAlignDrawings failure', () => {
      const drawingCompareService = TestBed.inject(DrawingCompareService);
      const serviceSpy = spyOn(drawingCompareService, 'manuallyAlignDrawings').and.returnValue(
        throwError('Manual align error')
      );

      actions$ = hot('a', { a: AnnotationsActions.manuallyAlignDrawings(<any>[5, 6, 7, 8]) });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.manualAlignDrawings$).toBeObservable(
        hot('a', { a: AnnotationsActions.manuallyAlignDrawingsError() })
      );
      expect(serviceSpy).toHaveBeenCalledWith(<any>[5, 6, 7, 8]);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledWith(
        'en.sharedAnnotationsDataAccess.drawingCompare.drawingCompareFailed'
      );
    });
  });

  describe('automaticAlignDrawings$', () => {
    it('should dispatch automaticallyAlignDrawingsSuccess action on automaticallyAlignDrawings success', () => {
      const drawingCompareService = TestBed.inject(DrawingCompareService);
      const serviceSpy = spyOn(drawingCompareService, 'automaticallyAlignDrawings').and.returnValue(
        of(<any>[1, 2, 3, 4, 5, 6])
      );

      actions$ = hot('a', { a: AnnotationsActions.automaticallyAlignDrawings('a', 'b', 1, 2, '[1,2,3,4,5]', 90) });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.automaticAlignDrawings$).toBeObservable(
        hot('a', { a: AnnotationsActions.automaticallyAlignDrawingsSuccess(<any>[1, 2, 3, 4, 5, 6]) })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(serviceSpy).toHaveBeenCalledWith('a', 'b', 1, 2, '[1,2,3,4,5]', 90);
    });

    it('should show an error toast and dispatch an automaticallyAlignDrawingsError action on automaticallyAlignDrawings failure', () => {
      const drawingCompareService = TestBed.inject(DrawingCompareService);
      const serviceSpy = spyOn(drawingCompareService, 'automaticallyAlignDrawings').and.returnValue(
        throwError('Automatic align error')
      );

      actions$ = hot('a', { a: AnnotationsActions.automaticallyAlignDrawings('a', 'b', 1, 2) });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.automaticAlignDrawings$).toBeObservable(
        hot('a', { a: AnnotationsActions.automaticallyAlignDrawingsError() })
      );

      expect(serviceSpy).toHaveBeenCalledWith('a', 'b', 1, 2, null, 0);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledWith(
        'en.sharedAnnotationsDataAccess.drawingCompare.drawingCompareFailed'
      );
    });
  });

  describe('cloneAndUnlinkAnnotations$', () => {
    describe('when drawingSwapSuccess$ is true', () => {
      it('should call cloneAndUnlinkAnnotations() and dispatch cloneAndUnlinkAnnotationsSuccess when service result is valid', () => {
        const drawingFacadeStub = TestBed.inject(DrawingsFacade);
        drawingFacadeStub.isDrawingSwapComplete$ = of(true);
        drawingFacadeStub.isDrawingSwapError$ = of(false);
        const originalDrawingId = 'originalId';
        const revisedDrawingId = 'revisedId';
        annotationsService = TestBed.inject(AnnotationsService);
        const serviceSpy = spyOn(annotationsService, 'cloneAndUnlinkAnnotations').and.returnValue(of(null));

        actions$ = hot('a', { a: AnnotationsActions.cloneAndUnlinkAnnotations(originalDrawingId, revisedDrawingId) });

        const annotationsEffects = TestBed.inject(AnnotationsEffects);
        expect(annotationsEffects.cloneAndUnlinkAnnotations$).toBeObservable(
          hot('a', { a: AnnotationsActions.cloneAndUnlinkAnnotationsSuccess() })
        );
        expect(serviceSpy).toHaveBeenCalledWith(originalDrawingId, revisedDrawingId);
        expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
      });

      it('should call cloneAndUnlinkAnnotations() and dispatch cloneAndUnlinkAnnotationsError when service result is invalid', () => {
        const drawingFacadeStub = TestBed.inject(DrawingsFacade);
        drawingFacadeStub.isDrawingSwapComplete$ = of(true);
        drawingFacadeStub.isDrawingSwapError$ = of(false);
        const originalDrawingId = 'originalId';
        const revisedDrawingId = 'revisedId';
        annotationsService = TestBed.inject(AnnotationsService);
        const serviceSpy = spyOn(annotationsService, 'cloneAndUnlinkAnnotations').and.returnValue(
          throwError('clone unlink error')
        );

        actions$ = hot('a', { a: AnnotationsActions.cloneAndUnlinkAnnotations(originalDrawingId, revisedDrawingId) });

        const annotationsEffects = TestBed.inject(AnnotationsEffects);
        expect(annotationsEffects.cloneAndUnlinkAnnotations$).toBeObservable(
          hot('a', { a: AnnotationsActions.cloneAndUnlinkAnnotationsError() })
        );
        expect(serviceSpy).toHaveBeenCalledWith(originalDrawingId, revisedDrawingId);
      });
    });

    describe('when drawingSwapSuccess$ is false', () => {
      it('should do nothing if there is an error during the drawing swap process', () => {
        const drawingFacadeStub = TestBed.inject(DrawingsFacade);
        drawingFacadeStub.isDrawingSwapComplete$ = of(false);
        drawingFacadeStub.isDrawingSwapError$ = of(true);
        const originalDrawingId = 'originalId';
        const revisedDrawingId = 'revisedId';
        annotationsService = TestBed.inject(AnnotationsService);
        const serviceSpy = spyOn(annotationsService, 'cloneAndUnlinkAnnotations');

        actions$ = hot('a', { a: AnnotationsActions.cloneAndUnlinkAnnotations(originalDrawingId, revisedDrawingId) });

        const annotationsEffects = TestBed.inject(AnnotationsEffects);
        expect(annotationsEffects.cloneAndUnlinkAnnotations$).toBeObservable(cold(''));
        expect(serviceSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('linkAnnotationGroup$', () => {
    it('should dispatch annotationsError if group is not found by id', () => {
      const annotationFacade = TestBed.inject(AnnotationsFacade);
      annotationFacade.annotationGroups$ = of([
        {
          id: 'different-group-id',
          annotations: [{}],
        },
      ] as AnnotationGroup[]);

      actions$ = hot('a', {
        a: AnnotationsActions.linkAnnotationGroup({ groupId: 'payload-group-id', takeoffId: 'payload-takeoff-id' }),
      });

      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.linkAnnotationGroup$).toBeObservable(
        hot('a', { a: AnnotationsActions.annotationsError() })
      );
    });

    it('should dispatch updateAnnotationGroup to update takeoffId on a found group and its annotations', () => {
      const existingGroup = {
        id: 'payload-group-id',
        estimateLineItemId: null,
        annotations: [
          {
            id: 'id0',
            takeoffId: null,
          },
          {
            id: 'id1',
            takeoffId: null,
          },
        ],
      } as AnnotationGroup;
      const annotationFacade = TestBed.inject(AnnotationsFacade);
      annotationFacade.annotationGroups$ = of([existingGroup]);

      actions$ = hot('a', {
        a: AnnotationsActions.linkAnnotationGroup({ groupId: 'payload-group-id', takeoffId: 'payload-takeoff-id' }),
      });

      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.linkAnnotationGroup$).toBeObservable(
        hot('a', {
          a: AnnotationsActions.updateAnnotationGroup({
            id: 'payload-group-id',
            estimateLineItemId: 'payload-takeoff-id',
            annotations: [
              {
                id: 'id0',
                takeoffId: 'payload-takeoff-id',
              },
              {
                id: 'id1',
                takeoffId: 'payload-takeoff-id',
              },
            ],
          } as AnnotationGroup),
        })
      );

      // it should not modify existing reference because that would be mutating state
      expect(existingGroup.estimateLineItemId).toBeFalsy();
    });
  });

  describe('unlinkTakeoff$', () => {
    it('should dispatch unlinkTakeoffsSuccess action on success', () => {
      const unlinkTakeoffIds: UnlinkTakeoffId[] = [
        { takeoffId: 'takeoff_Id1', groupId: 'group_Id1' },
        { takeoffId: 'takeoff_Id2', groupId: 'group_Id2' },
      ];

      const payload = {
        unlinkTakeoffIds: unlinkTakeoffIds,
      };

      const expectedUnlinkTakeoffIds: UnlinkTakeoffId[] = [...unlinkTakeoffIds];

      const expectedPayload = {
        unlinkTakeoffIds: expectedUnlinkTakeoffIds,
      };

      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'unlinkTakeoffs').and.returnValue(of(expectedUnlinkTakeoffIds));

      actions$ = hot('a', { a: AnnotationsActions.unlinkTakeoffs(payload) });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.unlinkTakeoff$).toBeObservable(
        hot('a', { a: AnnotationsActions.unlinkTakeoffsSuccess(expectedPayload) })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should dispatch unlinkTakeoffsError action on failure', () => {
      annotationsService = TestBed.inject(AnnotationsService);

      const serviceSpy = spyOn(annotationsService, 'unlinkTakeoffs').and.returnValue(throwError('error'));
      const unlinkTakeoffIds: UnlinkTakeoffId[] = [
        { takeoffId: 'takeoff_Id1', groupId: 'group_Id1' },
        { takeoffId: 'takeoff_Id2', groupId: 'group_Id2' },
      ];

      const payload = {
        unlinkTakeoffIds: unlinkTakeoffIds,
      };
      actions$ = hot('a', { a: AnnotationsActions.unlinkTakeoffs(payload) });

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.unlinkTakeoff$).toBeObservable(
        hot('a', { a: AnnotationsActions.unlinkTakeoffsError() })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('updateDescriptionsByTakeoffIds$', () => {
    it('should dispatch updateDescriptionsByTakeoffIdsSuccess on success and descriptions were updates on server', () => {
      const descriptionsByTakeoffIds: DescriptionByTakeoffIds[] = [
        {
          takeoffIds: ['takeoffId_1', 'takeoffId_2'],
          description: 'description-1',
        },
        {
          takeoffIds: ['takeoffId_3', 'takeoffId_4'],
          description: 'description-2',
        },
      ];

      annotationsService = TestBed.inject(AnnotationsService);
      const annotationServiceUpdateDescriptionsSpy = spyOn(
        annotationsService,
        'updateDescriptionByTakeoffIds'
      ).and.returnValue(of(true));

      actions$ = hot('a', { a: AnnotationsActions.updateDescriptionsByTakeoffIds(descriptionsByTakeoffIds) });

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.updateDescriptionsByTakeoffIds$).toBeObservable(
        hot('a', { a: AnnotationsActions.updateDescriptionsByTakeoffIdsSuccess(descriptionsByTakeoffIds) })
      );
      expect(annotationServiceUpdateDescriptionsSpy).toHaveBeenCalledTimes(1);
      expect(annotationServiceUpdateDescriptionsSpy).toHaveBeenCalledWith(descriptionsByTakeoffIds);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should dispatch updateDescriptionsByTakeoffIdsError on success and descriptions were NOT updates on server', () => {
      const descriptionsByTakeoffIds: DescriptionByTakeoffIds[] = [
        {
          takeoffIds: ['takeoffId_1', 'takeoffId_2'],
          description: 'description-1',
        },
        {
          takeoffIds: ['takeoffId_3', 'takeoffId_4'],
          description: 'description-2',
        },
      ];

      annotationsService = TestBed.inject(AnnotationsService);
      const annotationServiceUpdateDescriptionsSpy = spyOn(
        annotationsService,
        'updateDescriptionByTakeoffIds'
      ).and.returnValue(of(false));

      actions$ = hot('a', { a: AnnotationsActions.updateDescriptionsByTakeoffIds(descriptionsByTakeoffIds) });

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.updateDescriptionsByTakeoffIds$).toBeObservable(
        hot('a', { a: AnnotationsActions.updateDescriptionsByTakeoffIdsError() })
      );
      expect(annotationServiceUpdateDescriptionsSpy).toHaveBeenCalledTimes(1);
      expect(annotationServiceUpdateDescriptionsSpy).toHaveBeenCalledWith(descriptionsByTakeoffIds);
      expect(stateService.notifyActiveAnnotationsUpdated).not.toHaveBeenCalled();
    });

    it('should dispatch updateDescriptionsByTakeoffIdsError action on failure update descriptions on server', () => {
      const descriptionsByTakeoffIds: DescriptionByTakeoffIds[] = [
        {
          takeoffIds: ['takeoffId_1', 'takeoffId_2'],
          description: 'description-1',
        },
        {
          takeoffIds: ['takeoffId_3', 'takeoffId_4'],
          description: 'description-2',
        },
      ];

      annotationsService = TestBed.inject(AnnotationsService);
      const annotationServiceUpdateDescriptionsSpy = spyOn(
        annotationsService,
        'updateDescriptionByTakeoffIds'
      ).and.returnValue(throwError('error'));

      actions$ = hot('a', { a: AnnotationsActions.updateDescriptionsByTakeoffIds(descriptionsByTakeoffIds) });

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.updateDescriptionsByTakeoffIds$).toBeObservable(
        hot('a', { a: AnnotationsActions.updateDescriptionsByTakeoffIdsError() })
      );
      expect(annotationServiceUpdateDescriptionsSpy).toHaveBeenCalledTimes(1);
      expect(annotationServiceUpdateDescriptionsSpy).toHaveBeenCalledWith(descriptionsByTakeoffIds);
    });
  });

  describe('updateAnnotationStyles$', () => {
    const jobId = 'job-id';
    const stylesMap = { oldStyleId: 'newStyleId' };
    const updatedAnnotationGroupIds = ['annotation-group-1', 'annotation-group-2'];

    it('should dispatch updateAnnotationStylesSuccess when styles are correctly updated', () => {
      const annotationService = TestBed.inject(AnnotationsService);
      spyOn(annotationService, 'updateAnnotationStyles').and.returnValue(
        of({
          annotationGroupIds: updatedAnnotationGroupIds,
          stylesMap: stylesMap,
        })
      );

      actions$ = hot('a', { a: AnnotationsActions.updateAnnotationStyles({ jobId, stylesMap }) });

      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.updateAnnotationsStyles$).toBeObservable(
        hot('a', {
          a: AnnotationsActions.updateAnnotationStylesSuccess({
            updatedAnnotationGroupIds: updatedAnnotationGroupIds,
            stylesMap: stylesMap,
          }),
        })
      );
    });

    it('should dispatch updateAnnotationStylesFailure when styles are not updated due to an error', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();

      const error = new Error('Failed to update annotation styles');
      const annotationService = TestBed.inject(AnnotationsService);
      spyOn(annotationService, 'updateAnnotationStyles').and.callFake(() => {
        return throwError(error);
      });

      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      let emittedAction;
      annotationsEffects.updateAnnotationsStyles$.subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(AnnotationsActions.updateAnnotationStyles({ jobId, stylesMap }));
      tick(2000);

      expect(emittedAction).toEqual(AnnotationsActions.updateAnnotationStylesFailure());
    }));
  });

  describe('reloadAnnotationsAfterStyleMigration$', () => {
    const drawingId = 'drawing-id';

    it('should dispatch loadDrawingAnnotations', () => {
      const drawingsFacade = TestBed.inject(DrawingsFacade);
      drawingsFacade.selectedDrawing$ = of({ id: drawingId } as any);

      actions$ = hot('a', { a: AnnotationsActions.updateAnnotationStylesSuccess({} as any) });

      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.reloadAnnotationsAfterStyleMigration$).toBeObservable(
        hot('a', {
          a: AnnotationsActions.loadDrawingAnnotations(drawingId),
        })
      );
    });
  });

  describe('getMeasurementReportData$', () => {
    let anchorElement: HTMLAnchorElement;

    beforeEach(() => {
      spyOn(document, 'createElement').and.callFake(() => {
        anchorElement = {
          click: jasmine.createSpy('a.click') as any,
        } as HTMLAnchorElement;
        return anchorElement;
      });
    });

    it('should call getMeasurementReportData() and dispatch getMeasurementReportDataSuccess action when service result is valid', () => {
      const estimateName = 'estimateName';
      const measurementReportRequestObject: MeasurementReportRequest = {
        estimateId: '1234',
        drawings: {
          ['drawingId1']: { name: 'Drawing1', unitOfMeasure: 'Feet' },
          ['drawingId2']: { name: 'Drawing2', unitOfMeasure: 'Metric' },
        },
        layers: { ['layerId1']: 'Layer1', ['layerId2']: 'Layer2' },
      };

      const fakeBlob = new Blob(['TestData'], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      jasmine.clock().mockDate(new Date('2022-01-01'));
      const expectedFilename = estimateName + '_' + '20220101' + '.xlsx';

      actions$ = hot('a', {
        a: AnnotationsActions.getMeasurementReportData(measurementReportRequestObject, estimateName),
      });

      measurementReportService = TestBed.inject(MeasurementReportService);
      const getMeasurementReportDataSpy = spyOn(measurementReportService, 'getMeasurementReportData').and.returnValue(
        of(<Blob>fakeBlob)
      );

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.getMeasurementReportData$).toBeObservable(
        hot('a', { a: AnnotationsActions.getMeasurementReportDataSuccess(expectedFilename) })
      );
      expect(getMeasurementReportDataSpy).toHaveBeenCalledWith(measurementReportRequestObject);
    });

    it('should display a successful toast message when service result is valid', () => {
      const fakeBlob = new Blob(['TestData'], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const estimateName = 'estimateName';
      const measurementReportRequestObject: MeasurementReportRequest = {
        estimateId: '1234',
        drawings: {
          ['drawingId1']: { name: 'Drawing1', unitOfMeasure: 'Feet' },
          ['drawingId2']: { name: 'Drawing2', unitOfMeasure: 'Metric' },
        },
        layers: { ['layerId1']: 'Layer1', ['layerId2']: 'Layer2' },
      };

      jasmine.clock().mockDate(new Date('2022-01-01'));
      const expectedFilename = estimateName + '_' + '20220101' + '.xlsx';

      actions$ = hot('a', {
        a: AnnotationsActions.getMeasurementReportData(measurementReportRequestObject, estimateName),
      });
      annotationsService = TestBed.inject(AnnotationsService);

      const translocoService = TestBed.inject(TranslocoService);

      measurementReportService = TestBed.inject(MeasurementReportService);
      spyOn(measurementReportService, 'getMeasurementReportData').and.returnValue(of(<Blob>fakeBlob));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.getMeasurementReportData$).toBeObservable(
        hot('a', { a: AnnotationsActions.getMeasurementReportDataSuccess(expectedFilename) })
      );
      expect(toastService.success).toHaveBeenCalledWith(
        translocoService.translate('sharedAnnotations.measurementSummary.toast.completeMsg'),
        'success'
      );
    });

    it('should call getMeasurementReportData() and dispatch getMeasurementReportDataError and display an error toast message when the service errors', () => {
      const measurementReportRequestObject: MeasurementReportRequest = {
        estimateId: '1234',
        drawings: {
          ['drawingId1']: { name: 'Drawing1', unitOfMeasure: 'Feet' },
          ['drawingId2']: { name: 'Drawing2', unitOfMeasure: 'Metric' },
        },
        layers: { ['layerId1']: 'Layer1', ['layerId2']: 'Layer2' },
      };

      actions$ = hot('a', {
        a: AnnotationsActions.getMeasurementReportData(measurementReportRequestObject, 'estimateName'),
      });

      annotationsService = TestBed.inject(AnnotationsService);
      const translocoService = TestBed.inject(TranslocoService);

      measurementReportService = TestBed.inject(MeasurementReportService);
      const getMeasurementReportDataSpy = spyOn(measurementReportService, 'getMeasurementReportData').and.returnValue(
        throwError('error')
      );
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.getMeasurementReportData$).toBeObservable(
        hot('a', { a: AnnotationsActions.getMeasurementReportDataError() })
      );
      expect(getMeasurementReportDataSpy).toHaveBeenCalledWith(measurementReportRequestObject);
      expect(toastService.error).toHaveBeenCalledWith(
        translocoService.translate('sharedAnnotations.measurementSummary.toast.errorNotification')
      );
    });
  });

  describe('deleteAnnotationGroupsByItemIds$', () => {
    it('should call deleteAnnotationGroupsByItemIds and dispatch deleteAnnotationGroupsByItemIdsSuccess() action when service result is valid', () => {
      actions$ = hot('a', { a: AnnotationsActions.deleteAnnotationGroupsByItemIds(['lineItemId']) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'deleteAnnotationGroupsByItemIds').and.returnValue(
        of(true)
      );

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.deleteAnnotationGroupsByItemIds$).toBeObservable(
        hot('a', { a: AnnotationsActions.deleteAnnotationGroupsByItemIdsSuccess(['lineItemId']) })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call deleteAnnotationGroupsByItemIds$ method and dispatch deleteAnnotationGroupsByItemIdsError when the service errors', () => {
      actions$ = hot('a', { a: AnnotationsActions.deleteAnnotationGroupsByItemIds(['lineItemId']) });
      annotationsService = TestBed.inject(AnnotationsService);

      const serviceSpy = spyOn(annotationsService, 'deleteAnnotationGroupsByItemIds').and.returnValue(
        throwError('Delete annotations error')
      );
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.deleteAnnotationGroupsByItemIds$).toBeObservable(
        hot('a', { a: AnnotationsActions.deleteAnnotationGroupsByItemIdsError() })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });
});
