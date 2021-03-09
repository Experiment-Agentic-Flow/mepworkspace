import { ToolsService} from '@hcworkspace/canvas';
import {
  CanvasCommand,
  CanvasCommandRequest,
  COMMAND,
  TOOL_CATEGORY,
  TOOL_TYPE
} from '@hcworkspace/data-models/estimate-models';
import { AddTakeoffCanvasCommand } from '@hcworkspace/hcui/takeoff/data-access';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { hot } from '@nrwl/angular/testing';
import {  TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { NxModule } from '@nrwl/angular';
import { AnnotationsEffects } from './annotations.effects';
import { LogsFacade } from '@hcworkspace/logger';
import * as AnnotationsActions from './annotations.actions';
import { AnnotationsService } from '../services/annotations.service';
import { AnnotationGroup } from '../models/annotation-group.model';
import { AnnotationsFacade } from './annotations.facade';

describe('AnnotationEffects', () => {
  let actions$: Observable<any>;
  let effects: AnnotationsEffects;

  let annotationsService: AnnotationsService = <any>{
    getAnnotationsTemplate() {},
    saveAnnotationGroup(group) {},
    loadAnnotationsForDrawing(drawingId) {}
  };

  let annotationsFacade = {
    currentAnnotation$: of(<AnnotationGroup> { })
  };

  const logsFacade: LogsFacade = <any>{
    saveLog() {},
  };

  const mockToolsService = jasmine.createSpyObj('ToolsService', ['buildCommand']);

  const mockCancelRunCommand = <CanvasCommand>{
    id: 'id', // single use commands need a guid so we can remove them easily after execution
    type: TOOL_TYPE.simple,
    command: COMMAND.cancelRun,
    commandArgs: 'args',
    category: TOOL_CATEGORY.singleUseCommand,
    name: 'name',
    cssIcon: 'icon',
    enabled: true
  };

  const mockStartRunCommand = <CanvasCommand> {
    id: 'id', // single use commands need a guid so we can remove them easily after execution
    type: TOOL_TYPE.simple,
    command: COMMAND.changeTool,
    commandArgs: 'args',
    category: TOOL_CATEGORY.singleUseCommand,
    name: 'name',
    cssIcon: 'icon',
    enabled: true
  }

  const mockEndRunCommand = <CanvasCommand> {
    id: 'id', // single use commands need a guid so we can remove them easily after execution
    type: TOOL_TYPE.simple,
    command: COMMAND.endRun,
    commandArgs: 'args',
    category: TOOL_CATEGORY.singleUseCommand,
    name: 'name',
    cssIcon: 'icon',
    enabled: true
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        AnnotationsEffects,
        { provide: AnnotationsService, useFactory: () => annotationsService },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: ToolsService, useValue: mockToolsService },
        provideMockActions(() => actions$),
      ],
    });

    effects = TestBed.inject(AnnotationsEffects);
  });

  it('should be created', () => {
    effects = TestBed.inject(AnnotationsEffects);
    expect(effects).toBeTruthy();
  });

  describe('loadAnnotationsTemplate$', () => {
    it('should call getAnnotationsTemplate() method and dispatch loadAnnotationsTemplateSuccess() action when service result is valid and return a json string object', () => {
      actions$ = hot('a', { a: AnnotationsActions.loadAnnotationsTemplate() });

      annotationsService = TestBed.inject(AnnotationsService);

      const template = {
        id: 'id',
        linePattern: 'pattern',
        stroke: '',
        type:"triangle",
        version:'1',
        originX:"center",
        originY:"center",
        left: '240.67',
        top: '115.68',
        width:20,
        height:20,
        fill:"#A51D25"
      };

      const serviceSpy = spyOn(annotationsService, 'getAnnotationsTemplate').and.returnValue(of(template));

      effects = TestBed.inject(AnnotationsEffects);

      expect(effects.loadAnnotationsTemplate$).toBeObservable(hot('a', { a: AnnotationsActions.loadAnnotationsTemplateSuccess(template)}));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call getAnnotationsTemplate() method and dispatch loadAnnotationsTemplateError when the service errors', () => {
        actions$ = hot('a', { a: AnnotationsActions.loadAnnotationsTemplate() });
        annotationsService = TestBed.inject(AnnotationsService);

        const serviceSpy = spyOn(annotationsService, 'getAnnotationsTemplate').and.returnValue(throwError("Load template error"));
        effects = TestBed.inject(AnnotationsEffects);

        expect(effects.loadAnnotationsTemplate$).toBeObservable(hot('a', { a: AnnotationsActions.loadAnnotationsTemplateError("") }));

        expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('loadAnnotationsForDrawing$', () => {
    it('should call loadAnnotationsForDrawing and dispatch loadDrawingAnnotationsSuccess() action when service result is valid', () => {
      const annotationGroup: AnnotationGroup[] = [{
        id: 'id',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: 'line-item-id',
        measureType: 'count',
        annotations:[ {
          id: 'id',
            linePattern: 'pattern',
            stroke: '',
            type:"triangle",
            version:'1',
            left: '240.67',
            top: '115.68',
            width:20,
            height:20,
            fill:"#A51D25"
          }
        ]
      }];

      actions$ = hot('a', { a: AnnotationsActions.loadDrawingAnnotations('drawingId') });

      annotationsService = TestBed.inject(AnnotationsService);

      const serviceSpy = spyOn(annotationsService, 'loadAnnotationsForDrawing').and.returnValue(of(annotationGroup));

      effects = TestBed.inject(AnnotationsEffects);

      expect(effects.loadAnnotationsForDrawing$).toBeObservable(hot('a', { a: AnnotationsActions.loadDrawingAnnotationsSuccess(annotationGroup)}));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call loadAnnotationsForDrawing() method and dispatch loadDrawingAnnotationsError when the service errors', () => {
      const annotationGroup: AnnotationGroup[] = [{
        id: 'id',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: 'line-item-id',
        measureType: 'count',
        annotations:[ {
          id: 'id',
            linePattern: 'pattern',
            stroke: '',
            type:"triangle",
            version:'1',
            left: '240.67',
            top: '115.68',
            width:20,
            height:20,
            fill:"#A51D25"
          }
        ]
      }];

      actions$ = hot('a', { a: AnnotationsActions.loadDrawingAnnotations('drawingId') });
      annotationsService = TestBed.inject(AnnotationsService);

      const serviceSpy = spyOn(annotationsService, 'loadAnnotationsForDrawing').and.returnValue(throwError("Load annotations error"));
      effects = TestBed.inject(AnnotationsEffects);

      expect(effects.loadAnnotationsForDrawing$).toBeObservable(hot('a', { a: AnnotationsActions.loadDrawingAnnotationsError() }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('createAnnotationGroup$', () => {
    it('should start the current takeoff', () => {
      mockToolsService.buildCommand.and.returnValue(of(mockStartRunCommand));
      actions$ = hot('-a-|', { a: AnnotationsActions.createAnnotationGroup({}) });
      expect(effects.createAnnotationGroup$).toBeObservable(
        hot('-a-|', { a: new AddTakeoffCanvasCommand(mockStartRunCommand) })
      );
    });
  });

  describe('cancelTakeoff$', () => {
    it('should cancel the current takeoff', () => {
      mockToolsService.buildCommand.and.returnValue(of(mockCancelRunCommand));
      actions$ = hot('-a-|', { a: AnnotationsActions.cancelTakeoff() });
      expect(effects.cancelTakeoff$).toBeObservable(
        hot('-a-|', { a: new AddTakeoffCanvasCommand(mockCancelRunCommand) })
      );
    });
  });

  describe('resetTakeoff$', () => {
    it('should reset the current takeoff', () => {
      mockToolsService.buildCommand.and.returnValue(of(mockCancelRunCommand));
      actions$ = hot('-a-|', { a: AnnotationsActions.resetCurrentTakeoff() });
      expect(effects.resetCurrentTakeoff$).toBeObservable(
        hot('-a-|', { a: new AddTakeoffCanvasCommand(mockCancelRunCommand) })
      );
    });
  });

  describe('endRun$', () => {
    it('should dispatch end run command upon save annotation success', () => {
      mockToolsService.buildCommand.and.returnValue(of(mockEndRunCommand));
      actions$ = hot('-a-|', { a: AnnotationsActions.saveAnnotationGroupSuccess(<AnnotationGroup>{}) });
      expect(effects.endRun$).toBeObservable(
          hot('-a-|', { a: new AddTakeoffCanvasCommand(mockEndRunCommand) })
      );
    })
  })

  describe('updateAnnotationsOnScaleChange$', () => {
    it('should call updateAnnotationsOnScaleChange() and dispatch loadDrawingAnnotationsSuccess() action when service result is valid', () => {
      const annotationGroup: AnnotationGroup[] = [{
        id: 'id',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: 'line-item-id',
        measureType: 'count',
        annotations:[ {
          id: 'id',
          linePattern: 'pattern',
          stroke: '',
          type:"triangle",
          version:'1',
          left: '240.67',
          top: '115.68',
          length: '100',
          width:20,
          height:20,
          fill:"#A51D25"
        }
        ]
      }];
      actions$ = hot('a', { a: AnnotationsActions.updateAnnotationsOnScaleChange( { selectedScale: <any>{}, drawingId: 'drawingId' }) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'updateAnnotationsOnScaleChange').and.returnValue(of(annotationGroup));
      effects = TestBed.inject(AnnotationsEffects);
      expect(effects.updateAnnotationsOnScaleChange$).toBeObservable(hot('a', { a: AnnotationsActions.loadDrawingAnnotationsSuccess(annotationGroup)}));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
    it('should call updateAnnotationsOnScaleChange() method and dispatch annotationsError when the service errors', () => {
      actions$ = hot('a', { a: AnnotationsActions.updateAnnotationsOnScaleChange( { selectedScale: <any>{}, drawingId: 'drawingId' }) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'loadAnnotationsForDrawing').and.returnValue(throwError("annotations error"));
      effects = TestBed.inject(AnnotationsEffects);
      expect(effects.loadAnnotationsForDrawing$).toBeObservable(hot('a', { a: AnnotationsActions.annotationsError() }));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

});
