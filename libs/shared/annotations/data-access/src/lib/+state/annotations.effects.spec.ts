import { ToolsService} from '@hcworkspace/canvas';
import {
  CanvasCommand,
  COMMAND,
  TOOL_CATEGORY,
  TOOL_TYPE
} from '@hcworkspace/data-models/estimate-models';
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
import { AnnotationGroup } from '@hcworkspace/shared/annotations/model';
import { AnnotationsFacade } from './annotations.facade';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/utils-common';

describe('AnnotationEffects', () => {
  let actions$: Observable<any>;
  let effects: AnnotationsEffects;

  let annotationsService: AnnotationsService = <any>{
    getAnnotationsTemplate() {},
    saveAnnotationGroup(group) {},
    loadAnnotationsForDrawing(drawingId) {},
    deleteAnnotationGroupByEstimateLineItemId(estimateLineItemId) {},
    saveNonTakeoffAnnotationGroup() {},
    deleteAnnotationGroupById() {},
    updateAnnotationsOnScaleChange() {},
    loadDrawingIdsHasAnnotationsByEstimateId(estimateId) {}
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
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([]), TranslocoTestingModule],
      providers: [
        AnnotationsEffects,
        { provide: AnnotationsService, useFactory: () => annotationsService },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
        { provide: LogsFacade, useFactory: () => logsFacade },
        { provide: ToolsService, useValue: mockToolsService },
        provideMockActions(() => actions$),
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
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

      const template = <any>{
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
        annotations:[ <any>{
          id: 'id',
            linePattern: 'pattern',
            stroke: '',
            type:"triangle",
            version: 1,
            left: 240.67,
            top: 115.68,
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
      const annotationGroup: AnnotationGroup[] = <any>[{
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

  describe('deleteAnnotationGroupByEstimateLineItemId$', () => {
    it('should call deleteAnnotationGroupByEstimateLineItemId and dispatch deleteAnnotationGroupByEstimateLineItemIdSuccess() action when service result is valid', () => {

      actions$ = hot('a', { a: AnnotationsActions.deleteAnnotationGroupByEstimateLineItemId('lineItemId') });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'deleteAnnotationGroupByEstimateLineItemId').and.returnValue(of(true));

      effects = TestBed.inject(AnnotationsEffects);

      expect(effects.deleteAnnotationGroupByEstimateLineItemId$).toBeObservable(hot('a', { a: AnnotationsActions.deleteAnnotationGroupByEstimateLineItemIdSuccess('lineItemId')}));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call deleteAnnotationGroupByEstimateLineItemId$ method and dispatch loadDrawingAnnotationsError when the service errors', () => {
      actions$ = hot('a', { a: AnnotationsActions.deleteAnnotationGroupByEstimateLineItemId('lineItemId') });
      annotationsService = TestBed.inject(AnnotationsService);

      const serviceSpy = spyOn(annotationsService, 'deleteAnnotationGroupByEstimateLineItemId').and.returnValue(throwError("Delete annotations error"));
      effects = TestBed.inject(AnnotationsEffects);

      expect(effects.deleteAnnotationGroupByEstimateLineItemId$).toBeObservable(hot('a', { a: AnnotationsActions.deleteAnnotationGroupByEstimateLineItemIdError() }));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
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
        annotations:[<any>{id: "test"}]
      };

      actions$ = hot('a', { a: AnnotationsActions.saveNonTakeoffAnnotations(annotationGroup) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveNonTakeoffAnnotationGroup').and.returnValue(of(null));

      effects = TestBed.inject(AnnotationsEffects);

      expect(effects.saveNonTakeoffAnnotations$).toBeObservable(hot('a', { a: AnnotationsActions.saveNonTakeoffAnnotationsSuccess(annotationGroup) }));
      expect(serviceSpy).toHaveBeenCalledWith(annotationGroup);
    });

    it('should call saveNonTakeoffAnnotationGroup() and dispatch saveNonTakeoffAnnotationsError when the service errors', () => {
      actions$ = hot('a', { a: AnnotationsActions.saveNonTakeoffAnnotations(<any>{id: "test"}) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveNonTakeoffAnnotationGroup').and.returnValue(throwError("save error"));

      effects = TestBed.inject(AnnotationsEffects);

      expect(effects.saveNonTakeoffAnnotations$).toBeObservable(hot('a', { a: AnnotationsActions.saveNonTakeoffAnnotationsError() }));
      expect(serviceSpy).toHaveBeenCalledWith(<any>{id: "test"});
    });
  });

  describe('createAnnotationGroup$', () => {

     it('should start the current takeoff', () => {
      mockToolsService.buildCommand.and.returnValue(of(mockStartRunCommand));
      actions$ = hot('-a-|', { a: AnnotationsActions.createAnnotationGroup({}) });
      expect(effects.createAnnotationGroup$).toBeObservable(
        hot('-a-|', { a: AnnotationsActions.setActiveCanvasCommand(mockStartRunCommand) })
      );
    });

  });

  describe('cancelTakeoff$', () => {

    it('should cancel the current takeoff', () => {
      mockToolsService.buildCommand.and.returnValue(of(mockCancelRunCommand));
      actions$ = hot('-a-|', { a: AnnotationsActions.cancelTakeoff() });
      expect(effects.cancelTakeoff$).toBeObservable(
        hot('-a-|', { a: AnnotationsActions.setActiveCanvasCommand(mockCancelRunCommand) })
      );
    });
  });

  describe('resetTakeoff$', () => {
    it('should reset the current takeoff', () => {
      mockToolsService.buildCommand.and.returnValue(of(mockCancelRunCommand));
      actions$ = hot('-a-|', { a: AnnotationsActions.resetCurrentTakeoff() });
      expect(effects.resetCurrentTakeoff$).toBeObservable(
        hot('-a-|', { a: AnnotationsActions.setActiveCanvasCommand(mockCancelRunCommand) })
      );
    });
  });

  describe('endRun$', () => {
    it('should dispatch end run command upon save annotation success', () => {
      mockToolsService.buildCommand.and.returnValue(of(mockEndRunCommand));
      actions$ = hot('-a-|', { a: AnnotationsActions.saveAnnotationGroupSuccess(<AnnotationGroup>{}) });
      expect(effects.endRun$).toBeObservable(
          hot('-a-|', { a: AnnotationsActions.setActiveCanvasCommand(mockEndRunCommand) })
      );
    })
  })

  describe('updateAnnotationGroup$', () => {
    it('should call saveAnnotationGroup() and dispatch updateAnnotationGroupSuccess action when service result is valid', () => {
      const annotationGroup: AnnotationGroup = {
        id: 'id',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        measureType: null,
        annotations:[<any>{id: "test"}]
      };

      actions$ = hot('a', { a: AnnotationsActions.updateAnnotationGroup(annotationGroup) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroup').and.returnValue(of(null));

      effects = TestBed.inject(AnnotationsEffects);

      expect(effects.updateAnnotationGroup$).toBeObservable(hot('a', { a: AnnotationsActions.updateAnnotationGroupSuccess(annotationGroup) }));
      expect(serviceSpy).toHaveBeenCalledWith(annotationGroup);
    });

    it('should call saveAnnotationGroup() and dispatch annotationsError when the service errors', () => {
      actions$ = hot('a', { a: AnnotationsActions.updateAnnotationGroup(<any>{id: "test"}) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'saveAnnotationGroup').and.returnValue(throwError("save error"));

      effects = TestBed.inject(AnnotationsEffects);

      expect(effects.updateAnnotationGroup$).toBeObservable(hot('a', { a: AnnotationsActions.annotationsError() }));
      expect(serviceSpy).toHaveBeenCalledWith(<any>{id: "test"});
    });
  });

  describe('deleteAnnotationGroupById$', () => {
    it('should call deleteAnnotationGroupById() and dispatch deleteAnnotationGroupByIdSuccess action when service result is valid', () => {

      actions$ = hot('a', { a: AnnotationsActions.deleteAnnotationGroupById("groupid_489783") });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'deleteAnnotationGroupById').and.returnValue(of(null));
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService, "success");

      effects = TestBed.inject(AnnotationsEffects);

      expect(effects.deleteAnnotationGroupById$).toBeObservable(hot('a', { a: AnnotationsActions.deleteAnnotationGroupByIdSuccess("groupid_489783") }));
      expect(serviceSpy).toHaveBeenCalledWith("groupid_489783");
    });

    it('should display a successful toast message when service result is valid', () => {

      actions$ = hot('a', { a: AnnotationsActions.deleteAnnotationGroupById("successtest") });
      annotationsService = TestBed.inject(AnnotationsService);
      const translocoService = TestBed.inject(TranslocoService);
      const toastService = TestBed.inject(ToastService);
      const serviceSpy = spyOn(annotationsService, 'deleteAnnotationGroupById').and.returnValue(of(null));
      const toastSpy = spyOn(toastService, "success");

      effects = TestBed.inject(AnnotationsEffects);

      expect(effects.deleteAnnotationGroupById$).toBeObservable(hot('a', { a: AnnotationsActions.deleteAnnotationGroupByIdSuccess("successtest") }));
      expect(toastSpy).toHaveBeenCalledWith(translocoService.translate('estimateTakeoff.deleteItem.successDeleteGeneric'), 'success');
    });

    it('should call deleteAnnotationGroupById() and dispatch deleteAnnotationGroupByIdError when the service errors', () => {
      actions$ = hot('a', { a: AnnotationsActions.deleteAnnotationGroupById("test") });
      annotationsService = TestBed.inject(AnnotationsService);
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService, "error");

      const serviceSpy = spyOn(annotationsService, 'deleteAnnotationGroupById').and.returnValue(throwError("save error"));

      effects = TestBed.inject(AnnotationsEffects);

      expect(effects.deleteAnnotationGroupById$).toBeObservable(hot('a', { a: AnnotationsActions.deleteAnnotationGroupByIdError() }));
      expect(serviceSpy).toHaveBeenCalledWith("test");
      expect(toastSpy).toHaveBeenCalled();
    });

    it('should display an error toast message when the service errors', () => {

      actions$ = hot('a', { a: AnnotationsActions.deleteAnnotationGroupById("errortest") });
      annotationsService = TestBed.inject(AnnotationsService);
      const translocoService = TestBed.inject(TranslocoService);
      const toastService = TestBed.inject(ToastService);
      const serviceSpy = spyOn(annotationsService, 'deleteAnnotationGroupById').and.returnValue(throwError("save error"));
      const toastSpy = spyOn(toastService, "error");

      effects = TestBed.inject(AnnotationsEffects);

      expect(effects.deleteAnnotationGroupById$).toBeObservable(hot('a', { a: AnnotationsActions.deleteAnnotationGroupByIdError() }));
      expect(toastSpy).toHaveBeenCalledWith(translocoService.translate('estimateTakeoff.deleteItem.failureDelete'), 'error');
    });
  });

  describe('updateAnnotationsForScaleChange$', () => {
    it('should call updateAnnotationsOnScaleChange() and dispatch updateAnnotationScaleSuccess action when service result is valid', () => {
      const mockDrawingId = 'drawing-id';
      const mockMultiplier = 0.5;

      actions$ = hot('a', { a: AnnotationsActions.updateAnnotationScale(mockDrawingId, mockMultiplier) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'updateAnnotationsOnScaleChange').and.returnValue(of(null));

      effects = TestBed.inject(AnnotationsEffects);

      expect(effects.updateAnnotationsForScaleChange$).toBeObservable(hot('a', { a: AnnotationsActions.updateAnnotationScaleSuccess(mockDrawingId, mockMultiplier) }));
      expect(serviceSpy).toHaveBeenCalledWith(mockDrawingId, mockMultiplier);
    });

    it('should call updateAnnotationsOnScaleChange() and dispatch updateAnnotationScaleFailure when the service errors', () => {
      const mockDrawingId = 'drawing-id';
      const mockMultiplier = 0.5;
      const toastService = TestBed.inject(ToastService);
      const toastSpy = spyOn(toastService, "error");

      actions$ = hot('a', { a: AnnotationsActions.updateAnnotationScale(mockDrawingId, mockMultiplier) });
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = spyOn(annotationsService, 'updateAnnotationsOnScaleChange').and.returnValue(throwError("update error"));

      effects = TestBed.inject(AnnotationsEffects);

      expect(effects.updateAnnotationsForScaleChange$).toBeObservable(hot('a', { a: AnnotationsActions.updateAnnotationScaleFailure({ message: null }) }));
      expect(serviceSpy).toHaveBeenCalledWith(mockDrawingId, mockMultiplier);
      expect(toastSpy).toHaveBeenCalled();
    });
  });

  describe('updateAnnotationsScaleSuccess$', () => {
    it('should dispatch loadDrawingAnnotations action when updateAnnotationScaleSuccess', () => {
      const mockDrawingId = 'drawing-id';

      actions$ = hot('a', { a: AnnotationsActions.updateAnnotationScaleSuccess(mockDrawingId, 2) });
      effects = TestBed.inject(AnnotationsEffects);

      expect(effects.updateAnnotationsScaleSuccess$).toBeObservable(hot('a', { a: AnnotationsActions.loadDrawingAnnotations(mockDrawingId) }));
    });
  });

  describe('loadDrawingIdsHasAnnotationsByEstimateId$', () => {
    it('should call loadDrawingIdsHasAnnotationsByEstimateId and dispatch loadDrawingIdsHasAnnotationsByEstimateIdSuccess() action when service result is valid', () => {
      const mockDrawingIdsHasAnnotations: string[] = ['1', '2'];

      actions$ = hot('a', { a: AnnotationsActions.loadDrawingIdsHasAnnotationsByEstimateId('estimateId') });

      annotationsService = TestBed.inject(AnnotationsService);

      const serviceSpy = spyOn(annotationsService, 'loadDrawingIdsHasAnnotationsByEstimateId').and.returnValue(of(mockDrawingIdsHasAnnotations));

      effects = TestBed.inject(AnnotationsEffects);

      expect(effects.loadDrawingIdsHasAnnotationsByEstimateId$).toBeObservable(hot('a', { a: AnnotationsActions.loadDrawingIdsHasAnnotationsByEstimateIdSuccess(mockDrawingIdsHasAnnotations)}));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call loadDrawingIdsHasAnnotationsByEstimateId() method and dispatch loadDrawingIdsHasAnnotationsByEstimateIdError when the service errors', () => {
      actions$ = hot('a', { a: AnnotationsActions.loadDrawingIdsHasAnnotationsByEstimateId('estimateId') });
      annotationsService = TestBed.inject(AnnotationsService);

      const serviceSpy = spyOn(annotationsService, 'loadDrawingIdsHasAnnotationsByEstimateId').and.returnValue(throwError("Load drawing Ids error"));
      effects = TestBed.inject(AnnotationsEffects);

      expect(effects.loadDrawingIdsHasAnnotationsByEstimateId$).toBeObservable(hot('a', { a: AnnotationsActions.loadDrawingIdsHasAnnotationsByEstimateIdError() }));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

});
