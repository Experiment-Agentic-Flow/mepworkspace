import { TestBed } from '@angular/core/testing';
import { ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import {
  CanvasCommand,
  COMMAND,
  linePatternMap,
  ToolStyle,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/canvas-framework/model';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { LinePatternType, Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationPropertiesToUpdate,
  CrudOperation,
  DescriptionByTakeoffIds,
  TakeOffIdsByDrawingId,
  UnlinkTakeoffId,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';
import { NxModule } from '@nrwl/angular';
import { cold, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { Observable, of, throwError } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { AnnotationsService } from '../services/annotations.service';
import { DrawingCompareService } from '../services/drawing-compare.service';
import { MeasurementReportService } from '../services/measurement-report.service';
import * as AnnotationsActions from './annotations.actions';
import { AnnotationsEffects } from './annotations.effects';
import { AnnotationsFacade } from './annotations.facade';

describe('AnnotationEffects', () => {
  let actions$: Observable<any>;

  let annotationsService: AnnotationsService;
  let stateService: StateService;
  let toolsService: ToolsService;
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
    cssIcon: 'icon',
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
    linePattern: linePatternMap[LinePatternType.Solid],
  };

  const mockStartRunCommand = <CanvasCommand>{
    id: 'id', // single use commands need a guid so we can remove them easily after execution
    type: TOOL_TYPE.simple,
    command: COMMAND.changeTool,
    commandArgs: 'args',
    category: TOOL_CATEGORY.singleUseCommand,
    name: 'name',
    cssIcon: 'icon',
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
    cssIcon: 'icon',
    enabled: true,
  };

  const drawingFacadeStub = {
    isDrawingSwapComplete$: of(),
    isDrawingSwapError$: of(),
  };

  const stylesFacadeStub = {
    styles$: of(),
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
    stateService.enableDetachedWindows$ = of();
    stateService.notifyActiveAnnotationsUpdated = () => {};
    spyOnAllFunctions(stateService);

    toolsService = MockService(ToolsService);

    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), TranslocoTestingModule],
      providers: [
        AnnotationsEffects,
        { provide: AnnotationsService, useFactory: () => annotationsService },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: ToolsService, useValue: toolsService },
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

  it('should enableDetachedWindow is true when enableDetachedWindows$ is true ', () => {
    const stateService = TestBed.inject(StateService);
    stateService.enableDetachedWindows$ = of(true);
    const annotationsEffects = TestBed.inject(AnnotationsEffects);
    expect(annotationsEffects.enableDetachedWindow).toBeTruthy();
  });

  describe('loadAnnotationsForDrawing$', () => {
    it('should call loadAnnotationsForDrawing and dispatch loadDrawingAnnotationsSuccess() action when service result is valid', () => {
      const annotationGroup: AnnotationGroup[] = [
        {
          id: 'id',
          drawingId: 'drawingId',
          estimateId: 'estimateId',
          estimateLineItemId: 'line-item-id',
          measureType: 'count',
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
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService, 'success');

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.saveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveAnnotationGroupsSuccess(<any>expected) })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
      expect(toastSpy).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.split.success');
      expect(toastSpy).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.merge.success');
    });

    it('should call saveAnnotationGroups() and dispatch saveAnnotationGroupsSuccess action but not success toast when service result is valid and payload is empty', () => {
      const annotationGroupSaveObjects = [];

      const expected = [];

      actions$ = hot('a', { a: AnnotationsActions.saveAnnotationGroups(annotationGroupSaveObjects) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(of(null));
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService, 'success');

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.saveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveAnnotationGroupsSuccess(<any>expected) })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
      expect(toastSpy).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.split.success');
      expect(toastSpy).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.merge.success');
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
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService, 'error');

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.saveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveAnnotationGroupsError() })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(toastSpy).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.split.failure');
      expect(toastSpy).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.merge.failure');
    });

    it('should call saveAnnotationGroups() and dispatch saveAnnotationGroupsError but not dispatch an error toast when the service errors and payload length is 0', () => {
      const expected = <any>[];

      actions$ = hot('a', { a: AnnotationsActions.saveAnnotationGroups(expected) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(throwError('save error'));
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService, 'error');

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.saveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveAnnotationGroupsError() })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(toastSpy).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.split.failure');
      expect(toastSpy).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.merge.failure');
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
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService, 'success');

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.splitSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.splitSaveAnnotationGroupsSuccess(<any>expected) })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
      expect(toastSpy).toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.split.success');
    });

    it('should call saveAnnotationGroups() and dispatch saveAnnotationGroupsSuccess action but not success toast when service result is valid and payload is empty', () => {
      const annotationGroupSaveObjects = [];

      const expected = [];

      actions$ = hot('a', { a: AnnotationsActions.splitSaveAnnotationGroups(annotationGroupSaveObjects) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(of(null));
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService, 'success');

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.splitSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.splitSaveAnnotationGroupsSuccess(<any>expected) })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
      expect(toastSpy).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.split.success');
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
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService, 'error');

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.splitSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveAnnotationGroupsError() })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(toastSpy).toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.split.failure');
    });

    it('should call saveAnnotationGroups() and dispatch saveAnnotationGroupsError but not dispatch an error toast when the service errors and payload length is 0', () => {
      const expected = <any>[];

      actions$ = hot('a', { a: AnnotationsActions.splitSaveAnnotationGroups(expected) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(throwError('save error'));
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService, 'error');

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.splitSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveAnnotationGroupsError() })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(toastSpy).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.split.failure');
      expect(toastSpy).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.merge.failure');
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
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService, 'success');

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.mergeSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.mergeSaveAnnotationGroupsSuccess(<any>expected) })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
      expect(toastSpy).toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.merge.success');
    });

    it('should call saveAnnotationGroups() and dispatch mergeSaveAnnotationGroupsSuccess action but not success toast when service result is valid and payload is empty', () => {
      const annotationGroupSaveObjects = [];

      const expected = [];

      actions$ = hot('a', { a: AnnotationsActions.mergeSaveAnnotationGroups(annotationGroupSaveObjects) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(of(null));
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService, 'success');

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.mergeSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.mergeSaveAnnotationGroupsSuccess(<any>expected) })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
      expect(toastSpy).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.split.success');
      expect(toastSpy).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.merge.success');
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
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService, 'error');

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.mergeSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveAnnotationGroupsError() })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(toastSpy).toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.merge.failure');
    });

    it('should call saveAnnotationGroups() and dispatch saveAnnotationGroupsError but not dispatch an error toast when the service errors and payload length is 0', () => {
      const expected = <any>[];

      actions$ = hot('a', { a: AnnotationsActions.mergeSaveAnnotationGroups(expected) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroups').and.returnValue(throwError('save error'));
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService, 'error');

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.mergeSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveAnnotationGroupsError() })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(toastSpy).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.split.failure');
      expect(toastSpy).not.toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.merge.failure');
    });
  });

  describe('saveNonTakeoffAnnotations$', () => {
    it('should call saveNonTakeoffAnnotationGroup() and dispatch saveNonTakeoffAnnotationsSuccess action when service result is valid', () => {
      const annotationGroup: AnnotationGroup = {
        id: 'id',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        measureType: null,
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
        measureType: null,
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
        measureType: null,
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

    it('should call saveNonTakeoffAnnotationGroup() and dispatch saveNonTakeoffAnnotationsError when the service errors', () => {
      const expected = <any>{
        id: 'test',
        user: { id: '', name: '' },
      };

      actions$ = hot('a', { a: AnnotationsActions.saveNonTakeoffAnnotations(expected) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveNonTakeoffAnnotationGroup').and.returnValue(
        throwError('save error')
      );

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.saveNonTakeoffAnnotations$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveNonTakeoffAnnotationsError() })
      );
      expect(serviceSpy).toHaveBeenCalledWith(expected);
    });
  });

  describe('createAnnotationGroup$', () => {
    it('should start the current takeoff', () => {
      spyOn(toolsService, 'buildCommand').and.returnValue(of(mockStartRunCommand));
      actions$ = hot('-a-|', { a: AnnotationsActions.createAnnotationGroup({}) });

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.createAnnotationGroup$).toBeObservable(
        hot('-a-|', { a: AnnotationsActions.setActiveCanvasCommand(mockStartRunCommand) })
      );
    });
  });

  describe('cancelTakeoff$', () => {
    it('should cancel the current takeoff', () => {
      spyOn(toolsService, 'buildCommand').and.returnValue(of(mockCancelRunCommand));
      actions$ = hot('-a-|', { a: AnnotationsActions.cancelTakeoff() });

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.cancelTakeoff$).toBeObservable(
        hot('-a-|', { a: AnnotationsActions.setActiveCanvasCommand(mockCancelRunCommand) })
      );
    });
  });

  describe('resetTakeoff$', () => {
    it('should reset the current takeoff', () => {
      spyOn(toolsService, 'buildCommand').and.returnValue(of(mockCancelRunCommand));
      actions$ = hot('-a-|', { a: AnnotationsActions.resetCurrentTakeoff() });

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.resetCurrentTakeoff$).toBeObservable(
        hot('-a-|', { a: AnnotationsActions.setActiveCanvasCommand(mockCancelRunCommand) })
      );
    });
  });

  describe('endRun$', () => {
    it('should dispatch end run command upon save annotation success', () => {
      spyOn(toolsService, 'buildCommand').and.returnValue(of(mockEndRunCommand));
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
        measureType: null,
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
        measureType: null,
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
        measureType: null,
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
        measureType: null,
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
        measureType: null,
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
        measureType: null,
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
        measureType: null,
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
      annotationsEffects.enableDetachedWindow = true;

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
      const toastService = TestBed.inject(ToastService);
      const serviceSpy = spyOn(annotationsService, 'deleteAnnotationGroupById').and.returnValue(of(null));
      const toastSpy = spyOn(toastService, 'success');

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.deleteAnnotationGroupById$).toBeObservable(
        hot('a', { a: AnnotationsActions.deleteAnnotationGroupByIdSuccess('successtest') })
      );
      expect(toastSpy).toHaveBeenCalledWith(
        translocoService.translate('estimateTakeoff.deleteItem.successDeleteGeneric'),
        'success'
      );
    });

    it('should call deleteAnnotationGroupById() and dispatch deleteAnnotationGroupByIdError when the service errors', () => {
      actions$ = hot('a', { a: AnnotationsActions.deleteAnnotationGroupById('test') });
      annotationsService = TestBed.inject(AnnotationsService);
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService, 'error');

      const serviceSpy = spyOn(annotationsService, 'deleteAnnotationGroupById').and.returnValue(
        throwError('save error')
      );

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.deleteAnnotationGroupById$).toBeObservable(
        hot('a', { a: AnnotationsActions.deleteAnnotationGroupByIdError() })
      );
      expect(serviceSpy).toHaveBeenCalledWith('test');
      expect(toastSpy).toHaveBeenCalled();
    });

    it('should display an error toast message when the service errors', () => {
      actions$ = hot('a', { a: AnnotationsActions.deleteAnnotationGroupById('errortest') });
      annotationsService = TestBed.inject(AnnotationsService);
      const translocoService = TestBed.inject(TranslocoService);
      const toastService = TestBed.inject(ToastService);
      const serviceSpy = spyOn(annotationsService, 'deleteAnnotationGroupById').and.returnValue(
        throwError('save error')
      );
      const toastSpy = spyOn(toastService, 'error');

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.deleteAnnotationGroupById$).toBeObservable(
        hot('a', { a: AnnotationsActions.deleteAnnotationGroupByIdError() })
      );
      expect(toastSpy).toHaveBeenCalledWith(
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
    });

    it('should call updateAnnotationsOnScaleChange() and dispatch updateAnnotationScaleFailure when the service errors', () => {
      const mockDrawingId = 'drawing-id';
      const mockMultiplier = 0.5;
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService, 'error');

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
      expect(toastSpy).toHaveBeenCalled();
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
      spyOn(toolsService, 'buildSimpleCommand').and.callFake((commandName, commandArgs) => ({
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
      stylesFacade.styles$ = of([mockStyle]);
      annotationFacade.selectedAnnotationGroup$ = of({ id: 'test-group-id' } as AnnotationGroup);

      actions$ = hot('a', { a: AnnotationsActions.annotationStyleChanged('style1') });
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
      expect(annotationsEffects.annotationStyleChanged$).toBeObservable(
        hot('a', { a: AnnotationsActions.updateAnnotationProperties(expectedPropertiesToUpdate) })
      );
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
      spyOn(toolsService, 'buildSimpleCommand').and.returnValue(mockCommand);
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
      spyOn(toolsService, 'buildSimpleCommand').and.returnValue(mockCommand);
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
      spyOn(toolsService, 'buildSimpleCommand').and.returnValue(mockCommand);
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
      spyOn(toolsService, 'buildSimpleCommand').and.returnValue(mockCommand);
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
      spyOn(toolsService, 'buildSimpleCommand').and.returnValue(mockCommand);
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
      spyOn(toolsService, 'buildSimpleCommand').and.returnValue(mockCommand);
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
      spyOn(toolsService, 'buildSimpleCommand').and.returnValue(mockCommand);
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
      spyOn(toolsService, 'buildSimpleCommand').and.returnValue(mockCommand);
      actions$ = hot('a', { a: AnnotationsActions.includeInLength(true) });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.includeInLengthChanged$).toBeObservable(
        hot('a', { a: AnnotationsActions.setActiveCanvasCommand(mockCommand) })
      );
    });
  });

  describe('annotationLayerChanged$', () => {
    it('should dispatch setActiveCanvasCommand action', () => {
      const toolsService = TestBed.inject(ToolsService);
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

      spyOn(toolsService, 'buildSimpleCommand').and.returnValue(mockCommand);
      actions$ = hot('a', { a: AnnotationsActions.annotationLayerChanged('new_layer_id') });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.annotationLayerChanged$).toBeObservable(
        hot('a', { a: AnnotationsActions.setActiveCanvasCommand(mockCommand) })
      );
      expect(toolsService.buildSimpleCommand).toHaveBeenCalledWith(
        COMMAND.updateObjectLayer,
        jasmine.objectContaining(mockCommand.commandArgs)
      );
    });

    it('should set linkedView to undefined if annotations is empty', () => {
      const toolsService = TestBed.inject(ToolsService);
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

      spyOn(toolsService, 'buildSimpleCommand').and.returnValue(mockCommand);
      actions$ = hot('a', { a: AnnotationsActions.annotationLayerChanged('new_layer_id') });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.annotationLayerChanged$).toBeObservable(
        hot('a', { a: AnnotationsActions.setActiveCanvasCommand(mockCommand) })
      );
      expect(toolsService.buildSimpleCommand).toHaveBeenCalledWith(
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
      spyOn(toolsService, 'buildSimpleCommand').and.returnValue(mockCommand);
      actions$ = hot('a', { a: AnnotationsActions.annotationAdderElevationValueChanged(12, 'adder') });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.annotationAdderElevationValueChanged$).toBeObservable(
        hot('a', { a: AnnotationsActions.setActiveCanvasCommand(mockCommand) })
      );
    });
  });

  describe('setSelectedAnnotation$', () => {
    it('should dispatch loadMultiPageRunProperties action when an annotation is multipagerun', () => {
      const annotationFacade = TestBed.inject(AnnotationsFacade);
      annotationFacade.selectedAnnotationGroup$ = of(<any>{
        id: 'group-id',
        estimateId: 'estimate-id',
        multiPageId: 'multi-page-id',
      });
      annotationFacade.isMultiPageRunAnnotationSelected$ = of(true);

      actions$ = hot('a', { a: AnnotationsActions.setSelectedAnnotation('annotation-id') });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.setSelectedAnnotation$).toBeObservable(
        hot('a', { a: AnnotationsActions.loadMultiPageRunProperties('estimate-id', 'multi-page-id') })
      );
    });
  });

  describe('loadMultiPageRunAnnotationProperties$', () => {
    it('should dispatch loadMultiPageRunPropertiesSuccess action on getMultiPageRunProperties success', () => {
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'getMultiPageRunProperties').and.returnValue(of(<any>{}));

      actions$ = hot('a', { a: AnnotationsActions.loadMultiPageRunProperties('estimate-id', 'multi-page-id') });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.loadMultiPageRunAnnotationProperties$).toBeObservable(
        hot('a', { a: AnnotationsActions.loadMultiPageRunPropertiesSuccess(<any>{}) })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should dispatch loadMultiPageRunPropertiesError action on getMultiPageRunProperties failure', () => {
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'getMultiPageRunProperties').and.returnValue(
        throwError('Get MultiPageRunProperties error')
      );

      actions$ = hot('a', { a: AnnotationsActions.loadMultiPageRunProperties('estimate-id', 'multi-page-id') });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      expect(annotationsEffects.loadMultiPageRunAnnotationProperties$).toBeObservable(
        hot('a', { a: AnnotationsActions.loadMultiPageRunPropertiesError() })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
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
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService, 'error');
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
      expect(toastSpy).toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.failedSoftDeleteAnnotations');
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
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService, 'error');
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
      expect(toastSpy).toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.failedSoftDeleteAnnotations');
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
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService, 'error');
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
      expect(toastSpy).toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.drawingCompare.drawingCompareFailed');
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
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService, 'error');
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
      expect(toastSpy).toHaveBeenCalledWith('en.sharedAnnotationsDataAccess.drawingCompare.drawingCompareFailed');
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

  describe('annotationColorChanged$', () => {
    it('should dispatch setActiveCanvasCommand action', () => {
      const annotationFacade = TestBed.inject(AnnotationsFacade);
      const annotationProperty = 'baseFill';
      const color = 'test';
      const selectedAnnotationIds = ['test-1', 'test-2'];
      const mockCommand = {
        command: 'updateObjectColor',
        commandArgs: {
          groupId: 'group-id',
          color,
          annotationProperty,
          selectedAnnotationIds,
        },
        executeImmediately: true,
      } as CanvasCommand;

      annotationFacade.selectedAnnotationGroup$ = of({ id: 'group-id' } as AnnotationGroup);
      annotationFacade.selectedAnnotationIds$ = of(selectedAnnotationIds);
      spyOn(toolsService, 'buildSimpleCommand').and.returnValue(mockCommand);
      actions$ = hot('a', { a: AnnotationsActions.annotationColorChanged(annotationProperty, color) });

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.annotationColorChanged$).toBeObservable(
        hot('a', {
          a: AnnotationsActions.setActiveCanvasCommand(mockCommand),
        })
      );
    });
  });

  describe('getMeasurementReportData$', () => {
    it('should call getMeasurementReportData() and dispatch getMeasurementReportDataSuccess action when service result is valid', () => {
      const estimateId = "1234";
      const estimateName = "estimateName";
      const drawingsIds = ['1','2'];
      const fakeBlob = new Blob(['TestData'], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

      jasmine.clock().mockDate(new Date('2022-01-01'));
      const expectedFilename = estimateName + '_' + '20220101' + '.xlsx'; 

      actions$ = hot('a', { a: AnnotationsActions.getMeasurementReportData(estimateId, estimateName, drawingsIds) });
      
      measurementReportService = TestBed.inject(MeasurementReportService);
      const getMeasurementReportDataSpy = spyOn(measurementReportService, 'getMeasurementReportData').and.returnValue(of(<Blob>fakeBlob));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.getMeasurementReportData$).toBeObservable(
        hot('a', { a: AnnotationsActions.getMeasurementReportDataSuccess(expectedFilename) })
      );
      expect(getMeasurementReportDataSpy).toHaveBeenCalledWith(estimateId, drawingsIds);
    });

    it('should display a successful toast message when service result is valid', () => {
      const fakeBlob = new Blob(['TestData'], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const drawingsIds = ['1','2'];
      const estimateName = "estimateName";

      jasmine.clock().mockDate(new Date('2022-01-01'));
      const expectedFilename = estimateName + '_' + '20220101' + '.xlsx'; 

      actions$ = hot('a', { a: AnnotationsActions.getMeasurementReportData("estimateId", estimateName, drawingsIds) });
      annotationsService = TestBed.inject(AnnotationsService);

      const translocoService = TestBed.inject(TranslocoService);
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService, 'success');

      measurementReportService = TestBed.inject(MeasurementReportService);
      spyOn(measurementReportService, 'getMeasurementReportData').and.returnValue(of(<Blob>fakeBlob));
      
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.getMeasurementReportData$).toBeObservable(
        hot('a', { a: AnnotationsActions.getMeasurementReportDataSuccess(expectedFilename) })
      );
      expect(toastSpy).toHaveBeenCalledWith(
        translocoService.translate('sharedAnnotations.measurementSummary.toast.completeMsg'),
        'success'
      );
    });

    it('should call getMeasurementReportData() and dispatch getMeasurementReportDataError and display an error toast message when the service errors', () => {
      const drawingsIds = ['1','2'];
      actions$ = hot('a', { a: AnnotationsActions.getMeasurementReportData("estimateId", "estimateName", drawingsIds) });
      annotationsService = TestBed.inject(AnnotationsService);
      const translocoService = TestBed.inject(TranslocoService);
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService, 'error');

      measurementReportService = TestBed.inject(MeasurementReportService);
      const getMeasurementReportDataSpy = spyOn(measurementReportService, 'getMeasurementReportData').and.returnValue(throwError('error'));
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.getMeasurementReportData$).toBeObservable(
        hot('a', { a: AnnotationsActions.getMeasurementReportDataError() })
      );
      expect(getMeasurementReportDataSpy).toHaveBeenCalledWith("estimateId", drawingsIds);
      expect(toastSpy).toHaveBeenCalled();
      expect(toastSpy).toHaveBeenCalledWith(
        translocoService.translate('sharedAnnotations.measurementSummary.toast.errorNotification')
      );
    });
   });
});
