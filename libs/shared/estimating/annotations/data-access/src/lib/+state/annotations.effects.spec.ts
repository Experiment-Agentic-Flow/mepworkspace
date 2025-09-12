import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { Style } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationEvents, AnnotationGroupPersistenceData } from '@hcworkspace/shared/estimating/annotations/api';
import {
  ActionType,
  Annotation,
  AnnotationFilterState,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationPropertiesToUpdate,
  AnnotationType,
  CrudOperation,
  DescriptionByTakeoffIds,
  TakeOffIdsByDrawingId,
  UnlinkTakeoffId,
} from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store, StoreModule } from '@ngrx/store';
import { cold, hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, firstValueFrom, Observable, of, ReplaySubject, Subject, throwError } from 'rxjs';
import { take, toArray } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { AnnotationsService } from '../services/annotations.service';
import { DrawingCompareService } from '../services/drawing-compare.service';
import * as AnnotationsActions from './annotations.actions';
import { updateAnnotationBaseFilters, updateAnnotationFilterCategories } from './annotations.actions';
import { AnnotationsEffects } from './annotations.effects';
import { AnnotationsFacade } from './annotations.facade';
import { AnnotationsPartialState } from './annotations.reducer';

describe('AnnotationsEffects', () => {
  let actions$: Observable<any>;
  let annotationEffects: AnnotationsEffects;

  let annotationsFacade: AnnotationsFacade;
  let annotationsService: AnnotationsService;
  let drawingCompareService: DrawingCompareService;
  let drawingFacade: DrawingsFacade;
  let estimatesApi: EstimatesApi;
  let stateService: StateService;
  let stylesFacade: StylesFacade;
  let toastService: MepToastService;

  beforeEach(() => {
    annotationsFacade = MockService(AnnotationsFacade, {
      filterableAnnotationGroups$: EMPTY,
      currentAnnotation$: of(<AnnotationGroup>{}),
      selectedAnnotationGroup$: of(),
      pendingAnnotationGroupsById$: of({}),
      annotationGroups$: of([]),
    });

    annotationsService = MockService(AnnotationsService);
    spyOnAllFunctions(annotationsService);

    drawingFacade = MockService(DrawingsFacade, {
      selectedDrawing$: EMPTY,
    });

    drawingCompareService = MockService(DrawingCompareService);
    spyOnAllFunctions(drawingCompareService);

    estimatesApi = MockService(EstimatesApi, {
      get selectedEstimateId$() {
        return EMPTY;
      },
    });

    stateService = MockService(StateService);
    stateService.userId$ = of('');
    stateService.userName$ = of('');
    stateService.notifyActiveAnnotationsUpdated = () => {};
    spyOnAllFunctions(stateService);

    stylesFacade = MockService(StylesFacade, {
      companyStyles$: EMPTY,
      activeStyle$: of({
        lineColor: 'line color',
        fillColor: 'fill color',
        strokeWidth: 1,
        pointStyle: 'circle',
        pointColor: 'red',
        pointSize: 3,
        highlighterColor: 'yellow',
        highlighterWidth: 3,
        pointText: '',
        id: '123',
        name: 'Test Style',
        linePattern: 0,
        transparency: 0,
      } as Style),
    });

    toastService = MockService(MepToastService);
    spyOnAllFunctions(toastService);

    TestBed.configureTestingModule({
      imports: [
        StoreModule.forRoot({}),
        EffectsModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        AnnotationsEffects,
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: AnnotationsService, useValue: annotationsService },
        { provide: DrawingCompareService, useValue: drawingCompareService },
        { provide: DrawingsFacade, useValue: drawingFacade },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: MepToastService, useValue: toastService },
        { provide: StateService, useValue: stateService },
        { provide: StylesFacade, useValue: stylesFacade },
        provideMockActions(() => actions$),
      ],
    });
  });

  it('should be created', () => {
    const annotationsEffects = TestBed.inject(AnnotationsEffects);
    expect(annotationsEffects).toBeTruthy();
  });

  describe('loadAnnotationsForDrawing$', () => {
    it('should call loadAnnotationsForDrawing and dispatch loadDrawingAnnotationsSuccess() action when service result is valid', async () => {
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
          order: 1,
        },
      ];

      actions$ = of(AnnotationsActions.loadDrawingAnnotations('drawingId'));

      annotationsService = TestBed.inject(AnnotationsService);

      const serviceSpy = jest
        .spyOn(annotationsService, 'loadAnnotationsForDrawing')
        .mockReturnValue(of(annotationGroup));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.loadAnnotationsForDrawing$);
      expect(result.type).toEqual(AnnotationsActions.loadDrawingAnnotationsSuccess.type);
      expect((result as any).annotationGroups).toEqual(annotationGroup);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call loadAnnotationsForDrawing() method and dispatch loadDrawingAnnotationsError when the service errors', async () => {
      actions$ = of(AnnotationsActions.loadDrawingAnnotations('drawingId'));

      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = jest
        .spyOn(annotationsService, 'loadAnnotationsForDrawing')
        .mockReturnValue(throwError(() => 'Load annotations error'));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.loadAnnotationsForDrawing$);
      expect(result.type).toEqual(AnnotationsActions.loadDrawingAnnotationsError.type);

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('deleteAnnotationGroupByEstimateLineItemId$', () => {
    it('should call deleteAnnotationGroupByEstimateLineItemId and dispatch deleteAnnotationGroupByEstimateLineItemIdSuccess() action when service result is valid', async () => {
      actions$ = of(AnnotationsActions.deleteAnnotationGroupByEstimateLineItemId('lineItemId'));

      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = jest
        .spyOn(annotationsService, 'deleteAnnotationGroupByEstimateLineItemId')
        .mockReturnValue(of(true));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.deleteAnnotationGroupByEstimateLineItemId$);
      expect(result.type).toEqual(AnnotationsActions.deleteAnnotationGroupByEstimateLineItemIdSuccess.type);
      expect((result as any).payload).toEqual('lineItemId');

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call deleteAnnotationGroupByEstimateLineItemId$ method and dispatch loadDrawingAnnotationsError when the service errors', async () => {
      actions$ = of(AnnotationsActions.deleteAnnotationGroupByEstimateLineItemId('lineItemId'));
      annotationsService = TestBed.inject(AnnotationsService);

      const serviceSpy = jest
        .spyOn(annotationsService, 'deleteAnnotationGroupByEstimateLineItemId')
        .mockReturnValue(throwError(() => 'Delete annotations error'));
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.deleteAnnotationGroupByEstimateLineItemId$);
      expect(result.type).toEqual(AnnotationsActions.deleteAnnotationGroupByEstimateLineItemIdError.type);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('deleteLinkedViewAnnotations$', () => {
    it('should call saveAnnotationGroups and dispatch deleteLinkedViewAnnotationsSuccess() action when service result is valid', async () => {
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
      actions$ = of(AnnotationsActions.deleteLinkedViewAnnotations(<any>annotationGroupSaveObjects));
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(of(true));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.deleteLinkedViewAnnotations$);
      expect(result.type).toEqual(AnnotationsActions.deleteLinkedViewAnnotationsSuccess.type);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should call saveAnnotationGroups method and dispatch deleteLinkedViewAnnotationsError when the service errors', async () => {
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
      actions$ = of(AnnotationsActions.deleteLinkedViewAnnotations(<any>annotationGroupSaveObjects));
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = jest
        .spyOn(annotationsService, 'saveAnnotationGroups')
        .mockReturnValue(throwError(() => 'Delete annotations error'));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.deleteLinkedViewAnnotations$);
      expect(result.type).toEqual(AnnotationsActions.deleteLinkedViewAnnotationsError.type);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('saveLinkedViewAnnotations$', () => {
    it('should call saveAnnotationGroups() and dispatch saveLinkedViewAnnotationsSuccess$ action when successful', async () => {
      const annotationGroupSaveObjects = [
        {
          annotationGroup: {
            id: 'id1',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            measureType: null,
            annotations: [<any>{ id: 'test' }],
            order: 1,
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
            order: 2,
          },
          crudOperation: CrudOperation.save,
        },
      ];

      const expected = [
        {
          annotationGroup: {
            ...annotationGroupSaveObjects[0].annotationGroup,
            user: { id: '', name: '' },
          } as AnnotationGroup,
          crudOperation: CrudOperation.save,
        },
        {
          annotationGroup: {
            ...annotationGroupSaveObjects[1].annotationGroup,
            user: { id: '', name: '' },
          } as AnnotationGroup,
          crudOperation: CrudOperation.save,
        },
      ] as AnnotationGroupSaveObject[];

      actions$ = of(AnnotationsActions.saveLinkedViewAnnotations(<any>annotationGroupSaveObjects));
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(of(null));
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.saveLinkedViewAnnotations$);
      expect(result.type).toEqual(AnnotationsActions.saveLinkedViewAnnotationsSuccess.type);
      expect((result as any).payload).toEqual(expected);
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should add current user info to the annotation data if no user info is present', async () => {
      const annotationGroupSaveObjects = [
        {
          annotationGroup: {
            id: 'id1',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            measureType: null,
            annotations: [<any>{ id: 'test' }],
            order: 1,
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
            order: 2,
          },
          crudOperation: CrudOperation.save,
        },
      ];

      const expected = [
        {
          annotationGroup: {
            ...annotationGroupSaveObjects[0].annotationGroup,
            user: { id: 'abc42', name: 'weasley' },
          } as AnnotationGroup,
          crudOperation: CrudOperation.save,
        },
        {
          annotationGroup: {
            ...annotationGroupSaveObjects[1].annotationGroup,
            user: { id: 'abc42', name: 'weasley' },
          } as AnnotationGroup,
          crudOperation: CrudOperation.save,
        },
      ] as AnnotationGroupSaveObject[];

      stateService = TestBed.inject(StateService);
      stateService.userId$ = of('abc42');
      stateService.userName$ = of('weasley');

      actions$ = of(AnnotationsActions.saveLinkedViewAnnotations(<any>annotationGroupSaveObjects));
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.saveLinkedViewAnnotations$);
      expect(result.type).toEqual(AnnotationsActions.saveLinkedViewAnnotationsSuccess.type);
      expect((result as any).payload).toEqual(expected);
      expect(serviceSpy).toHaveBeenCalledWith(expected);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should NOT add current user info to the annotation data if user info is present', async () => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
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
          actionType: ActionType.split,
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
          actionType: ActionType.split,
        },
      ];

      stateService = TestBed.inject(StateService);
      stateService.userId$ = of('abc42');
      stateService.userName$ = of('weasley');

      actions$ = of(AnnotationsActions.saveLinkedViewAnnotations(annotationGroupSaveObjects));
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(of(null));
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.saveLinkedViewAnnotations$);
      expect(result.type).toEqual(AnnotationsActions.saveLinkedViewAnnotationsSuccess.type);
      expect((result as any).payload).toEqual(annotationGroupSaveObjects);
      expect(serviceSpy).toHaveBeenCalledWith(annotationGroupSaveObjects);
    });

    it('should call saveAnnotationGroups() and dispatch saveLinkedViewAnnotationsError on error', async () => {
      const expected: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: 'test',
            user: { id: '', name: '' },
            order: 1,
          } as AnnotationGroup,
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
        {
          annotationGroup: {
            id: 'test1',
            user: { id: '', name: '' },
            order: 2,
          } as AnnotationGroup,
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
      ];

      actions$ = of(AnnotationsActions.saveLinkedViewAnnotations(expected));
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = jest
        .spyOn(annotationsService, 'saveAnnotationGroups')
        .mockReturnValue(throwError(() => 'save error'));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.saveLinkedViewAnnotations$);
      expect(result.type).toEqual(AnnotationsActions.saveLinkedViewAnnotationsError.type);
      expect(serviceSpy).toHaveBeenCalledWith(expected as AnnotationGroupSaveObject[]);
    });
  });

  describe('saveAnnotationGroups$', () => {
    it('should set pending annotation groups', async () => {
      annotationsFacade.pendingAnnotationGroupsById$ = of({
        'group-id': { id: 'group-id' } as AnnotationGroup,
      });

      const pendingAnnotationGroup = {
        id: 'group-id',
        annotations: [{ id: 'annotation-id', groupId: 'group-id', type: AnnotationType.connectImage }],
      } as AnnotationGroup;
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: pendingAnnotationGroup,
          crudOperation: CrudOperation.save,
          actionType: undefined,
        } as AnnotationGroupSaveObject,
      ];
      actions$ = of(AnnotationsActions.saveAnnotationGroups(annotationGroupSaveObjects));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.saveAnnotationGroups$);
      expect(result.type).toEqual(AnnotationsActions.setPendingAnnotationGroups.type);
      expect((result as any).groups).toEqual([pendingAnnotationGroup]);
    });

    it('should save non pending annotation groups', async () => {
      annotationsFacade.pendingAnnotationGroupsById$ = of({
        'group-id': { id: 'group-id' } as AnnotationGroup,
      });

      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: 'another-group-id',
            annotations: [{ id: 'another-annotation-id', groupId: 'another-group-id', type: AnnotationType.rectangle }],
          } as AnnotationGroup,
          crudOperation: CrudOperation.save,
          actionType: undefined,
        } as AnnotationGroupSaveObject,
      ];
      actions$ = of(AnnotationsActions.saveAnnotationGroups(annotationGroupSaveObjects));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.saveAnnotationGroups$);
      expect(result.type).toEqual(AnnotationsActions.saveNonPendingAnnotationGroups.type);
      expect((result as any).payload).toEqual(annotationGroupSaveObjects);
    });

    it('should set pending annotation groups and save non pending annotation groups', () => {
      annotationsFacade.pendingAnnotationGroupsById$ = of({
        'group-id': { id: 'group-id' } as AnnotationGroup,
      });

      const pendingAnnotationGroup = {
        id: 'group-id',
        annotations: [{ id: 'annotation-id', groupId: 'group-id', type: AnnotationType.connectImage }],
      } as AnnotationGroup;
      const nonPendingAnnotationGroup = {
        id: 'another-group-id',
        annotations: [{ id: 'another-annotation-id', groupId: 'another-group-id', type: AnnotationType.line }],
      } as AnnotationGroup;
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: pendingAnnotationGroup,
          crudOperation: CrudOperation.save,
          actionType: undefined,
        } as AnnotationGroupSaveObject,
        {
          annotationGroup: nonPendingAnnotationGroup,
          crudOperation: CrudOperation.save,
          actionType: ActionType.merge,
        } as AnnotationGroupSaveObject,
      ];
      const pendingAnnotationGroupSaveOject = [
        {
          annotationGroup: nonPendingAnnotationGroup,
          crudOperation: CrudOperation.save,
          actionType: ActionType.merge,
        } as AnnotationGroupSaveObject,
      ];

      actions$ = hot('a', { a: AnnotationsActions.saveAnnotationGroups(annotationGroupSaveObjects) });

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.saveAnnotationGroups$).toBeObservable(
        hot('(bc)', {
          b: AnnotationsActions.setPendingAnnotationGroups([pendingAnnotationGroup]),
          c: AnnotationsActions.saveNonPendingAnnotationGroups(pendingAnnotationGroupSaveOject),
        })
      );
    });

    it('should add current user info to the annotation data if no user info is present', () => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: 'id1',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            order: 1,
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
            order: 2,
            annotations: [<any>{ id: 'test' }],
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
      ];

      const expected = [
        {
          annotationGroup: {
            ...annotationGroupSaveObjects[0].annotationGroup,
            user: { id: 'abc42', name: 'weasley' },
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
        {
          annotationGroup: {
            ...annotationGroupSaveObjects[1].annotationGroup,
            user: { id: 'abc42', name: 'weasley' },
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
      ];

      stateService = TestBed.inject(StateService);
      stateService.userId$ = of('abc42');
      stateService.userName$ = of('weasley');

      actions$ = hot('a', { a: AnnotationsActions.saveAnnotationGroups(annotationGroupSaveObjects) });
      annotationsService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.saveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveNonPendingAnnotationGroups(<any>expected) })
      );
    });

    it('should NOT add current user info to the annotation data if user info is present', () => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: 'id1',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            order: 1,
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
            order: 2,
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

      actions$ = hot('a', { a: AnnotationsActions.saveAnnotationGroups(annotationGroupSaveObjects) });
      annotationsService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.saveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveNonPendingAnnotationGroups(annotationGroupSaveObjects) })
      );
    });
  });

  describe('saveNonPendingAnnotationGroups$', () => {
    it('should call saveAnnotationGroups() and dispatch both saveAnnotationGroupsSuccess and AnnotationEvents.saveAnnotationGroupsSuccess actions', async () => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: 'test-id',
            drawingId: 'test-drawing-id',
            estimateId: 'test-estimate-id',
            order: 1,
            annotations: [{ id: 'test-annotation' } as Annotation] as Annotation[],
          } as AnnotationGroup,
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
      ];

      actions$ = of(AnnotationsActions.saveNonPendingAnnotationGroups(annotationGroupSaveObjects));
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const results = await firstValueFrom(annotationsEffects.saveNonPendingAnnotationGroups$.pipe(toArray()));

      expect(results.length).toBe(2);

      expect(results[0].type).toContain('[Annotations]');
      expect(results[0].type).toEqual(AnnotationsActions.saveAnnotationGroupsSuccess.type);

      expect(results[1].type).toContain('[Annotations API]');
      expect(results[1].type).toEqual(AnnotationEvents.saveAnnotationGroupsSuccess.type);

      expect((results[0] as any).payload).toEqual(annotationGroupSaveObjects);
      expect((results[1] as any).payload).toEqual(annotationGroupSaveObjects);

      expect(serviceSpy).toHaveBeenCalledWith(annotationGroupSaveObjects);

      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should show successfullyLinkedAnnotation toaster if action type is linkGroup and saveAnnotationGroups was successfully', async () => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: 'test-id',
            drawingId: 'test-drawing-id',
            estimateId: 'test-estimate-id',
            order: 1,
            annotations: [{ id: 'test-annotation' } as Annotation] as Annotation[],
          } as AnnotationGroup,
          crudOperation: CrudOperation.save,
          actionType: ActionType.linkGroup,
        },
      ];

      actions$ = of(AnnotationsActions.saveNonPendingAnnotationGroups(annotationGroupSaveObjects));
      annotationsService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      await firstValueFrom(annotationsEffects.saveNonPendingAnnotationGroups$);

      expect(toastService.success).toHaveBeenCalledWith(
        'sharedAnnotationsDataAccess.successfullyLinkedAnnotation',
        'success'
      );
    });

    it('should handle errors when saveAnnotationGroups fails', fakeAsync(() => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: 'test-error-id',
            drawingId: 'test-drawing-id',
            estimateId: 'test-estimate-id',
            estimateLineItemId: 'test-line-item-id',
            order: 1,
            annotations: [<any>{ id: 'test-annotation' }],
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
      ];

      annotationsService = TestBed.inject(AnnotationsService);
      jest
        .spyOn(annotationsService, 'saveAnnotationGroups')
        .mockReturnValue(throwError(() => new Error('Failed to save annotation groups')));

      const effects = TestBed.inject(AnnotationsEffects);

      actions$ = of(AnnotationsActions.saveNonPendingAnnotationGroups(annotationGroupSaveObjects));
      effects.saveNonPendingAnnotationGroups$.subscribe();

      tick(5000);

      expect(annotationsService.saveAnnotationGroups).toHaveBeenCalledWith(annotationGroupSaveObjects);

      expect(stateService.notifyActiveAnnotationsUpdated).not.toHaveBeenCalled();
    }));

    it('should call saveAnnotationGroups() and dispatch saveAnnotationGroupsError on failure', fakeAsync(() => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: 'test-id',
            user: { id: '', name: '' },
            order: 1,
            drawingId: 'drawing-id',
            estimateId: 'estimate-id',
            estimateLineItemId: 'line-item-id',
            annotations: [],
          } as AnnotationGroup,
          crudOperation: CrudOperation.save,
          actionType: ActionType.addPoint,
        },
      ];

      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();

      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = jest
        .spyOn(annotationsService, 'saveAnnotationGroups')
        .mockReturnValue(throwError(() => 'save error'));

      const effects = TestBed.inject(AnnotationsEffects);
      let emittedAction;
      effects.saveNonPendingAnnotationGroups$.subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(AnnotationsActions.saveNonPendingAnnotationGroups(annotationGroupSaveObjects));
      tick(2000);

      expect(serviceSpy).toHaveBeenCalledWith(annotationGroupSaveObjects);
    }));

    it('should handle error on saveAnnotationGroups()', () => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: 'test-id',
            user: { id: '', name: '' },
            order: 1,
            drawingId: 'drawing-id',
            estimateId: 'estimate-id',
            estimateLineItemId: 'line-item-id',
            annotations: [],
          } as AnnotationGroup,
          crudOperation: CrudOperation.save,
          actionType: ActionType.addPoint,
        },
      ];

      const action = AnnotationsActions.saveNonPendingAnnotationGroups(annotationGroupSaveObjects);
      actions$ = of(action);

      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = jest
        .spyOn(annotationsService, 'saveAnnotationGroups')
        .mockReturnValue(throwError(() => 'save error'));

      const effects = TestBed.inject(AnnotationsEffects);

      effects.saveNonPendingAnnotationGroups$.subscribe();

      expect(serviceSpy).toHaveBeenCalledWith(annotationGroupSaveObjects);
    });

    it('should show failedToLinkAnnotation toaster if action type is linkGroup and saveAnnotationGroups failed', fakeAsync(() => {
      const actionsSubject = new Subject<any>();
      actions$ = actionsSubject.asObservable();

      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: 'test-id',
            drawingId: 'test-drawing-id',
            estimateId: 'test-estimate-id',
            order: 1,
            annotations: [{ id: 'test-annotation' } as Annotation] as Annotation[],
          } as AnnotationGroup,
          crudOperation: CrudOperation.save,
          actionType: ActionType.linkGroup,
        },
      ];

      annotationsService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(throwError(() => 'save error'));

      TestBed.inject(AnnotationsEffects).saveNonPendingAnnotationGroups$.subscribe();
      actionsSubject.next(AnnotationsActions.saveNonPendingAnnotationGroups(annotationGroupSaveObjects));

      tick(8000);

      expect(toastService.error).toHaveBeenCalledWith('sharedAnnotationsDataAccess.failedToLinkAnnotation', 'error');
    }));

    it('should use hot marble testing to verify multiple actions are emitted', () => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: 'test-id',
            drawingId: 'test-drawing-id',
            estimateId: 'test-estimate-id',
            estimateLineItemId: 'test-line-item-id',
            order: 1,
            annotations: [<any>{ id: 'test-annotation' }],
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.split,
        },
      ];

      actions$ = hot('a', { a: AnnotationsActions.saveNonPendingAnnotationGroups(annotationGroupSaveObjects) });
      annotationsService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.saveNonPendingAnnotationGroups$).toBeObservable(
        hot('(ab)', {
          a: AnnotationsActions.saveAnnotationGroupsSuccess(annotationGroupSaveObjects),
          b: AnnotationEvents.saveAnnotationGroupsSuccess(annotationGroupSaveObjects),
        })
      );
    });

    it('should notify active annotations updated when actions are emitted', async () => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: 'test-notification-id',
            drawingId: 'test-drawing-id',
            estimateId: 'test-estimate-id',
            estimateLineItemId: 'line-item-id',
            order: 1,
            annotations: [<any>{ id: 'test-annotation' }],
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.addPoint,
        },
      ];

      const action = AnnotationsActions.saveNonPendingAnnotationGroups(annotationGroupSaveObjects);
      actions$ = of(action);

      annotationsService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(of(null));

      const notifySpy = jest.spyOn(stateService, 'notifyActiveAnnotationsUpdated');

      const effects = TestBed.inject(AnnotationsEffects);

      await firstValueFrom(effects.saveNonPendingAnnotationGroups$.pipe(take(1)));

      expect(notifySpy).toHaveBeenCalled();
    });
  });
  describe('splitSaveAnnotationGroups$', () => {
    it('should call saveAnnotationGroups() and dispatch splitSaveAnnotationGroupsSuccess action and success toast when service result is valid', async () => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: 'id1',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            order: 1,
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
            order: 2,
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

      actions$ = of(AnnotationsActions.splitSaveAnnotationGroups(annotationGroupSaveObjects));
      annotationsService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.splitSaveAnnotationGroups$);
      expect(result.type).toEqual(AnnotationsActions.splitSaveAnnotationGroupsSuccess.type);
      expect((result as any).payload).toEqual(expected);
      expect(annotationsService.saveAnnotationGroups).toHaveBeenCalledWith(expected);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
      expect(toastService.success).toHaveBeenCalledWith('sharedAnnotationsDataAccess.split.success');
    });

    it('should call saveAnnotationGroups() and dispatch saveAnnotationGroupsSuccess action but not success toast when service result is valid and payload is empty', async () => {
      const annotationGroupSaveObjects = [];

      const expected = [];

      actions$ = of(AnnotationsActions.splitSaveAnnotationGroups(annotationGroupSaveObjects));
      annotationsService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.splitSaveAnnotationGroups$);
      expect(result.type).toEqual(AnnotationsActions.splitSaveAnnotationGroupsSuccess.type);
      expect((result as any).payload).toEqual(expected);
      expect(annotationsService.saveAnnotationGroups).toHaveBeenCalledWith(expected);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
      expect(toastService.success).not.toHaveBeenCalledWith('sharedAnnotationsDataAccess.split.success');
    });

    it('should add current user info to the annotation data if no user info is present', () => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: 'id1',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            order: 1,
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
            order: 2,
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
      jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.splitSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.splitSaveAnnotationGroupsSuccess(<any>expected) })
      );
    });

    it('should NOT add current user info to the annotation data if user info is present', () => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: 'id1',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            order: 1,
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
            order: 2,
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

      actions$ = hot('a', { a: AnnotationsActions.splitSaveAnnotationGroups(annotationGroupSaveObjects) });
      annotationsService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.splitSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.splitSaveAnnotationGroupsSuccess(annotationGroupSaveObjects) })
      );
    });

    it('should call saveAnnotationGroups() and dispatch saveAnnotationGroupsError and dispatch an error toast when the service errors', async () => {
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

      actions$ = of(AnnotationsActions.splitSaveAnnotationGroups(expected));
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = jest
        .spyOn(annotationsService, 'saveAnnotationGroups')
        .mockReturnValue(throwError(() => 'save error'));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.splitSaveAnnotationGroups$);
      expect(result.type).toEqual(AnnotationsActions.saveAnnotationGroupsError.type);
      expect(serviceSpy).toHaveBeenCalledWith(expected);
    });
  });

  describe('mergeSaveAnnotationGroups$', () => {
    it('should call saveAnnotationGroups() and dispatch mergeSaveAnnotationGroupsSuccess action and success toast when service result is valid', async () => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: 'id1',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            order: 1,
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
            order: 2,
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

      actions$ = of(AnnotationsActions.mergeSaveAnnotationGroups(annotationGroupSaveObjects));
      annotationsService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.mergeSaveAnnotationGroups$);
      expect(result.type).toEqual(AnnotationsActions.mergeSaveAnnotationGroupsSuccess.type);
      expect((result as any).payload).toEqual(expected);
      expect(annotationsService.saveAnnotationGroups).toHaveBeenCalledWith(expected);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
      expect(toastService.success).toHaveBeenCalledWith('sharedAnnotationsDataAccess.merge.success');
    });

    it('should call saveAnnotationGroups() and dispatch mergeSaveAnnotationGroupsSuccess action but not success toast when service result is valid and payload is empty', async () => {
      const annotationGroupSaveObjects = [];

      const expected = [];

      actions$ = of(AnnotationsActions.mergeSaveAnnotationGroups(annotationGroupSaveObjects));
      annotationsService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.mergeSaveAnnotationGroups$);
      expect(result.type).toEqual(AnnotationsActions.mergeSaveAnnotationGroupsSuccess.type);
      expect((result as any).payload).toEqual(expected);
      expect(annotationsService.saveAnnotationGroups).toHaveBeenCalledWith(expected);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
      expect(toastService.success).not.toHaveBeenCalledWith('sharedAnnotationsDataAccess.split.success');
      expect(toastService.success).not.toHaveBeenCalledWith('sharedAnnotationsDataAccess.merge.success');
    });

    it('should add current user info to the annotation data if no user info is present', () => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: 'id1',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            order: 1,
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
            order: 2,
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
      jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.mergeSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.mergeSaveAnnotationGroupsSuccess(<any>expected) })
      );
    });

    it('should NOT add current user info to the annotation data if user info is present', () => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: 'id1',
            drawingId: 'drawingId',
            estimateId: 'estimateId',
            estimateLineItemId: null,
            order: 1,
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
            order: 2,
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

      actions$ = hot('a', { a: AnnotationsActions.mergeSaveAnnotationGroups(annotationGroupSaveObjects) });
      annotationsService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.mergeSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.mergeSaveAnnotationGroupsSuccess(annotationGroupSaveObjects) })
      );
    });

    it('should call saveAnnotationGroups() and dispatch saveAnnotationGroupsError and dispatch an error toast when the service errors', async () => {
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

      actions$ = of(AnnotationsActions.mergeSaveAnnotationGroups(expected));
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = jest
        .spyOn(annotationsService, 'saveAnnotationGroups')
        .mockReturnValue(throwError(() => 'save error'));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.mergeSaveAnnotationGroups$);
      expect(result.type).toEqual(AnnotationsActions.saveAnnotationGroupsError.type);
      expect(serviceSpy).toHaveBeenCalledWith(expected);
    });
  });

  describe('commitPendingAnnotationGroups$', () => {
    it('should call saveAnnotationGroups and dispatch commitPendingAnnotationGroupsSuccess action when service result is valid', async () => {
      const annotationGroup: AnnotationGroup = {
        id: 'id',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        annotations: [<any>{ id: 'test' }],
        order: 1,
      };

      const expected = {
        ...annotationGroup,
        user: { id: '', name: '' },
      };

      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: expected,
          actionType: undefined,
          crudOperation: CrudOperation.save,
        } as AnnotationGroupSaveObject,
      ];

      actions$ = of(AnnotationsActions.commitPendingAnnotationGroups([annotationGroup]));
      annotationsService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.commitPendingAnnotationGroups$);
      expect(result.type).toEqual(AnnotationsActions.commitPendingAnnotationGroupsSuccess.type);
      expect((result as any).groups).toEqual([expected]);
      expect(annotationsService.saveAnnotationGroups).toHaveBeenCalledWith(annotationGroupSaveObjects);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should add current user info to the annotation data if no user info is present', () => {
      const annotationGroup: AnnotationGroup = {
        id: 'id',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        annotations: [<any>{ id: 'test' }],
        order: 1,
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

      actions$ = hot('a', { a: AnnotationsActions.commitPendingAnnotationGroups([annotationGroup]) });
      annotationsService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.commitPendingAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.commitPendingAnnotationGroupsSuccess([expected]) })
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
        order: 1,
      };

      stateService = TestBed.inject(StateService);
      stateService.userId$ = of('abc42');
      stateService.userName$ = of('weasley');

      actions$ = hot('a', { a: AnnotationsActions.commitPendingAnnotationGroups([annotationGroup]) });
      annotationsService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.commitPendingAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.commitPendingAnnotationGroupsSuccess([annotationGroup]) })
      );
    });

    it('should call saveAnnotationGroups() and dispatch commitPendingAnnotationGroupsError when the service errors', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();

      const annotationGroup = <AnnotationGroup>{
        id: 'test',
        user: { id: '', name: '' },
      };

      annotationsService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationsService, 'saveAnnotationGroups').mockImplementation(() => {
        return throwError(() => 'annotations-saved-failed');
      });

      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      let emittedAction;
      annotationsEffects.commitPendingAnnotationGroups$.subscribe((action) => {
        emittedAction = action;
      });

      actionsSubject.next(AnnotationsActions.commitPendingAnnotationGroups([annotationGroup]));

      tick(8000);
      expect(toastService.error).toHaveBeenCalledWith('sharedAnnotationsDataAccess.failedToSaveAnnotations');
      expect(emittedAction).toEqual(AnnotationsActions.commitPendingAnnotationGroupsError('annotations-saved-failed'));
    }));

    it('should dispatch linkedAnnotationGroupsPersistenceRequiresHandling when group has estimateLineItemId', async () => {
      const annotationGroup: AnnotationGroup = {
        id: 'test-id',
        drawingId: 'test-drawing',
        estimateId: 'test-estimate',
        estimateLineItemId: 'test-line-item-id', // This triggers the special handling
        annotations: [<any>{ id: 'test-annotation' }],
        order: 1,
        user: {
          id: 'test-user',
          name: 'Test User',
        },
      };

      const expectedPayload: AnnotationGroupPersistenceData = {
        groupsToCreate: [annotationGroup],
        actionType: ActionType.createGroup,
        groupsToUpdate: [],
        groupIdsToDelete: [],
        takeoffIdsToDelete: [],
      };

      stateService = TestBed.inject(StateService);
      stateService.userId$ = of('test-user');
      stateService.userName$ = of('Test User');

      actions$ = hot('a', { a: AnnotationsActions.commitPendingAnnotationGroups([annotationGroup]) });

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.commitPendingAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.linkedAnnotationGroupsPersistenceRequiresHandling(expectedPayload) })
      );
      expect(annotationsService.saveAnnotationGroups).not.toHaveBeenCalled();
      expect(stateService.notifyActiveAnnotationsUpdated).not.toHaveBeenCalled();
    });
  });

  describe('updateAnnotationGroups$', () => {
    it('should call saveAnnotationGroups() with the payload and dispatch updateAnnotationGroupsSuccess action when service results are valid', async () => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: 'id1',
            drawingId: 'drawingId1',
            estimateId: 'estimateId1',
            estimateLineItemId: null,
            annotations: <any>[{ id: 'test1' }],
            order: 1,
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.updateWorkspaceScale,
        },
        {
          annotationGroup: {
            id: 'id2',
            drawingId: 'drawingId2',
            estimateId: 'estimateId2',
            estimateLineItemId: null,
            annotations: <any>[{ id: 'test2' }],
            order: 2,
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.updateWorkspaceScale,
        },
      ];

      actions$ = of(AnnotationsActions.updateAnnotationGroups(annotationGroupSaveObjects));
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.updateAnnotationGroups$);
      expect(result.type).toEqual(AnnotationsActions.updateAnnotationGroupsSuccess.type);
      expect((result as any).payload).toEqual(annotationGroupSaveObjects);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(serviceSpy).toHaveBeenCalledWith(annotationGroupSaveObjects);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should return annotationsError when saveAnnotationGroups fails', async () => {
      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: 'id1',
            drawingId: 'drawingId1',
            estimateId: 'estimateId1',
            estimateLineItemId: null,
            annotations: <any>[{ id: 'test1' }],
            order: 1,
            user: { id: '', name: '' },
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.updateWorkspaceScale,
        },
        {
          annotationGroup: {
            id: 'id2',
            drawingId: 'drawingId2',
            estimateId: 'estimateId2',
            estimateLineItemId: null,
            annotations: <any>[{ id: 'test2' }],
            order: 2,
            user: { id: '', name: '' },
          },
          crudOperation: CrudOperation.save,
          actionType: ActionType.updateWorkspaceScale,
        },
      ];

      actions$ = of(AnnotationsActions.updateAnnotationGroups(annotationGroupSaveObjects));
      annotationsService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationsService, 'saveAnnotationGroups').mockReturnValue(throwError(() => 'save error'));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      const result = await firstValueFrom(annotationsEffects.updateAnnotationGroups$);
      expect(result.type).toEqual(AnnotationsActions.annotationsError.type);
      expect(annotationsService.saveAnnotationGroups).toHaveBeenCalledTimes(1);
    });
  });

  describe('updateLinkedViewAnnotation$', () => {
    it('should call updateLinkedViewAnnotation() and dispatch updateLinkedViewAnnotationSuccess action when service result is valid', async () => {
      const annotationGroup: AnnotationGroup = {
        id: '12345',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        annotations: <any>[{ id: 'test' }],
        order: 1,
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

      actions$ = of(AnnotationsActions.updateLinkedViewAnnotation(annotationGroup, viewport));
      annotationsService = TestBed.inject(AnnotationsService);
      jest
        .spyOn(annotationsService, 'updateLinkedViewAnnotation')
        .mockReturnValue(of(<any>[{ id: '12345' }, { id: '6789' }]));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.updateLinkedViewAnnotation$);
      expect(result.type).toEqual(AnnotationsActions.updateLinkedViewAnnotationSuccess.type);
      expect((result as any).payload).toEqual(expected);
      expect(annotationsService.updateLinkedViewAnnotation).toHaveBeenCalledWith(annotationGroup, viewport);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should add current user info to the annotation data if no user info is present', async () => {
      const annotationGroup: AnnotationGroup = {
        id: 'id',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        annotations: [<any>{ id: 'test' }],
        order: 1,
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

      actions$ = of(AnnotationsActions.updateLinkedViewAnnotation(annotationGroup, viewport));
      annotationsService = TestBed.inject(AnnotationsService);
      jest
        .spyOn(annotationsService, 'updateLinkedViewAnnotation')
        .mockReturnValue(of(<any>[{ id: '12345' }, { id: '6789' }]));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.updateLinkedViewAnnotation$);
      expect(result.type).toEqual(AnnotationsActions.updateLinkedViewAnnotationSuccess.type);
      expect((result as any).payload).toEqual([{ id: '12345' }, { id: '6789' }]);
      expect(annotationsService.updateLinkedViewAnnotation).toHaveBeenCalledWith(expectedAnnotation, viewport);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should NOT add current user info to the annotation data if user info is present', async () => {
      const annotationGroup: AnnotationGroup = {
        id: 'id',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        annotations: [<any>{ id: 'test' }],
        order: 1,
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

      actions$ = of(AnnotationsActions.updateLinkedViewAnnotation(annotationGroup, viewport));
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = jest
        .spyOn(annotationsService, 'updateLinkedViewAnnotation')
        .mockReturnValue(of(<any>[{ id: '12345' }, { id: '6789' }]));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.updateLinkedViewAnnotation$);
      expect(result.type).toEqual(AnnotationsActions.updateLinkedViewAnnotationSuccess.type);
      expect((result as any).payload).toEqual([{ id: '12345' }, { id: '6789' }]);
      expect(serviceSpy).toHaveBeenCalledWith(annotationGroup, viewport);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should call updateLinkedViewAnnotation() and dispatch updateLinkedViewAnnotationError when the service errors', async () => {
      const annotationGroup: AnnotationGroup = {
        id: '12345',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        annotations: <any>[{ id: 'test' }],
        order: 1,
      };

      const viewport = {
        a: 1.5,
        b: 0,
        c: 0,
        d: 1.5,
        tx: 259.43,
        ty: -1456.78,
      };

      actions$ = of(AnnotationsActions.updateLinkedViewAnnotation(annotationGroup, viewport));
      annotationsService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationsService, 'updateLinkedViewAnnotation').mockReturnValue(throwError(() => 'save error'));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.updateLinkedViewAnnotation$);
      expect(result.type).toEqual(AnnotationsActions.updateLinkedViewAnnotationError.type);
      expect(annotationsService.updateLinkedViewAnnotation).toHaveBeenCalledWith(annotationGroup, viewport);
    });
  });

  describe('deleteAnnotationGroupById$', () => {
    it('should call deleteAnnotationGroupById() and dispatch deleteAnnotationGroupByIdSuccess action when service result is valid', async () => {
      actions$ = of(AnnotationsActions.deleteAnnotationGroupById('groupid_489783'));
      annotationsService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationsService, 'deleteAnnotationGroupById').mockReturnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      const stateService = TestBed.inject(StateService);

      const result = await firstValueFrom(annotationsEffects.deleteAnnotationGroupById$);
      expect(result.type).toEqual(AnnotationsActions.deleteAnnotationGroupByIdSuccess.type);
      expect((result as any).payload).toEqual('groupid_489783');
      expect(annotationsService.deleteAnnotationGroupById).toHaveBeenCalledWith('groupid_489783');
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should display a successful toast message when service result is valid', async () => {
      actions$ = of(AnnotationsActions.deleteAnnotationGroupById('success-test'));
      annotationsService = TestBed.inject(AnnotationsService);
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(annotationsService, 'deleteAnnotationGroupById').mockReturnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.deleteAnnotationGroupById$);
      expect(result.type).toEqual(AnnotationsActions.deleteAnnotationGroupByIdSuccess.type);
      expect((result as any).payload).toEqual('success-test');
      expect(toastService.success).toHaveBeenCalledWith(
        translocoService.translate('estimateTakeoff.deleteItem.successDeleteGeneric'),
        'success'
      );
    });

    it('should call deleteAnnotationGroupById() and dispatch deleteAnnotationGroupByIdError when the service errors', async () => {
      const annotationGroupId = 'test';
      actions$ = of(AnnotationsActions.deleteAnnotationGroupById(annotationGroupId));
      annotationsService = TestBed.inject(AnnotationsService);

      jest.spyOn(annotationsService, 'deleteAnnotationGroupById').mockReturnValue(throwError(() => 'Save error'));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.deleteAnnotationGroupById$);
      expect(result.type).toEqual(AnnotationsActions.deleteAnnotationGroupByIdError.type);
      expect(annotationsService.deleteAnnotationGroupById).toHaveBeenCalledWith('test');
      expect(toastService.error).toHaveBeenCalled();
    });

    it('should display an error toast message when the service errors', async () => {
      const annotationGroupId = 'error-test';
      actions$ = of(AnnotationsActions.deleteAnnotationGroupById(annotationGroupId));
      annotationsService = TestBed.inject(AnnotationsService);
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(annotationsService, 'deleteAnnotationGroupById').mockReturnValue(throwError(() => 'Save error'));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.deleteAnnotationGroupById$);
      expect(result.type).toEqual(AnnotationsActions.deleteAnnotationGroupByIdError.type);
      expect(toastService.error).toHaveBeenCalledWith(
        translocoService.translate('estimateTakeoff.deleteItem.failureDelete'),
        'error'
      );
    });
  });

  describe('updateAnnotationsForScaleChange$', () => {
    it('should call updateAnnotationsOnScaleChange() and dispatch updateAnnotationScaleSuccess action when service result is valid', async () => {
      const mockDrawingId = 'drawing-id';
      const mockMultiplier = 0.5;

      actions$ = of(AnnotationsActions.updateAnnotationScale(mockDrawingId, mockMultiplier));
      annotationsService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationsService, 'updateAnnotationsOnScaleChange').mockReturnValue(of(null));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.updateAnnotationsForScaleChange$);
      expect(result.type).toEqual(AnnotationsActions.updateAnnotationScaleSuccess.type);
      expect((result as any).drawingId).toEqual(mockDrawingId);
      expect((result as any).scaleMultiplierRatio).toEqual(mockMultiplier);
      expect(annotationsService.updateAnnotationsOnScaleChange).toHaveBeenCalledWith(mockDrawingId, mockMultiplier);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should call updateAnnotationsOnScaleChange() and dispatch updateAnnotationScaleFailure when the service errors', async () => {
      const mockDrawingId = 'drawing-id';
      const mockMultiplier = 0.5;

      actions$ = of(AnnotationsActions.updateAnnotationScale(mockDrawingId, mockMultiplier));
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = jest
        .spyOn(annotationsService, 'updateAnnotationsOnScaleChange')
        .mockReturnValue(throwError(() => 'update error'));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.updateAnnotationsForScaleChange$);
      expect(result.type).toEqual(AnnotationsActions.updateAnnotationScaleFailure.type);
      expect(serviceSpy).toHaveBeenCalledWith(mockDrawingId, mockMultiplier);
      expect(toastService.error).toHaveBeenCalled();
      expect(stateService.notifyActiveAnnotationsUpdated).not.toHaveBeenCalled();
    });
  });

  describe('updateAnnotationsScaleSuccess$', () => {
    it('should dispatch loadDrawingAnnotations action when updateAnnotationScaleSuccess', async () => {
      const mockDrawingId = 'drawing-id';

      actions$ = of(AnnotationsActions.updateAnnotationScaleSuccess(mockDrawingId, 2));
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.updateAnnotationsScaleSuccess$);
      expect(result.type).toEqual(AnnotationsActions.loadDrawingAnnotations.type);
      expect((result as any).drawingId).toEqual(mockDrawingId);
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
        annotationDescription: 'test-description',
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
        customDescription: 'test-description',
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

  describe('setAnnotationsVisibilityByTakeoffId$', () => {
    it('should dispatch setAnnotationsVisibilityByTakeoffIdSuccess action on success', async () => {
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

      annotationsService = TestBed.inject(AnnotationsService);
      jest
        .spyOn(annotationsService, 'setAnnotationsVisibilityByTakeoffId')
        .mockReturnValue(of(expectedTakeOffIdsByDrawingId));

      actions$ = of(AnnotationsActions.setAnnotationsVisibilityByTakeoffId(payload));
      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      const result = await firstValueFrom(annotationsEffects.setAnnotationsVisibilityByTakeoffId$);
      expect(result.type).toEqual(AnnotationsActions.setAnnotationsVisibilityByTakeoffIdSuccess.type);
      expect((result as any).takeOffIdsByDrawingIds).toEqual(expectedTakeOffIdsByDrawingId);
      expect((result as any).isVisible).toEqual(false);
      expect(annotationsService.setAnnotationsVisibilityByTakeoffId).toHaveBeenCalledExactlyOnceWith(
        payload.takeOffIdsByDrawingIds,
        payload.isVisible
      );
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should dispatch setAnnotationsVisibilityByTakeoffIdError action on failure', async () => {
      annotationsService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationsService, 'setAnnotationsVisibilityByTakeoffId').mockReturnValue(throwError(() => 'error'));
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
      actions$ = of(AnnotationsActions.setAnnotationsVisibilityByTakeoffId(payload));
      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      const result = await firstValueFrom(annotationsEffects.setAnnotationsVisibilityByTakeoffId$);
      expect(result.type).toEqual(AnnotationsActions.setAnnotationsVisibilityByTakeoffIdError.type);
      expect(annotationsService.setAnnotationsVisibilityByTakeoffId).toHaveBeenCalledExactlyOnceWith(
        payload.takeOffIdsByDrawingIds,
        payload.isVisible
      );
      expect(stateService.notifyActiveAnnotationsUpdated).not.toHaveBeenCalled();
    });
  });

  describe('setAnnotationsVisibilityByGroupIds$', () => {
    it('should dispatch setAnnotationsVisibilityByGroupIdsSuccess action on success', async () => {
      const groupIds: string[] = ['groupId1', 'groupId2'];

      const payload = {
        groupIds: groupIds,
        isVisible: false,
      };

      const expectedGroupIds: string[] = ['groupId1'];

      annotationsService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationsService, 'setAnnotationsVisibilityByGroupIds').mockReturnValue(of(expectedGroupIds));

      actions$ = of(AnnotationsActions.setAnnotationsVisibilityByGroupIds(payload));
      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      const result = await firstValueFrom(annotationsEffects.setAnnotationsVisibilityByGroupIds$);
      expect(result.type).toEqual(AnnotationsActions.setAnnotationsVisibilityByGroupIdsSuccess.type);
      expect((result as any).groupIds).toEqual(expectedGroupIds);
      expect((result as any).isVisible).toEqual(false);
      expect(annotationsService.setAnnotationsVisibilityByGroupIds).toHaveBeenCalledExactlyOnceWith(
        payload.groupIds,
        payload.isVisible
      );
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should dispatch setAnnotationsVisibilityByGroupIdsError action on failure', async () => {
      annotationsService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationsService, 'setAnnotationsVisibilityByGroupIds').mockReturnValue(throwError(() => 'error'));
      const groupIds: string[] = ['groupId1', 'groupId2'];
      const payload = {
        groupIds: groupIds,
        isVisible: false,
      };
      actions$ = of(AnnotationsActions.setAnnotationsVisibilityByGroupIds(payload));
      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      const result = await firstValueFrom(annotationsEffects.setAnnotationsVisibilityByGroupIds$);
      expect(result.type).toEqual(AnnotationsActions.setAnnotationsVisibilityByGroupIdsError.type);
      expect(annotationsService.setAnnotationsVisibilityByGroupIds).toHaveBeenCalledTimes(1);
      expect(toastService.error).toHaveBeenCalledWith('sharedAnnotationsDataAccess.failedSoftDeleteAnnotations');
    });
  });

  describe('manualAlignDrawings$', () => {
    it('should dispatch manuallyAlignDrawingsSuccess action on manuallyAlignDrawings success', async () => {
      const drawingCompareService = TestBed.inject(DrawingCompareService);
      jest.spyOn(drawingCompareService, 'manuallyAlignDrawings').mockReturnValue(of(<any>[1, 2, 3, 4, 5, 6]));

      actions$ = of(AnnotationsActions.manuallyAlignDrawings(<any>[5, 6, 7, 8]));
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.manualAlignDrawings$);
      expect(result.type).toEqual(AnnotationsActions.manuallyAlignDrawingsSuccess.type);
      expect((result as any).matrix).toEqual([1, 2, 3, 4, 5, 6]);
      expect(drawingCompareService.manuallyAlignDrawings).toHaveBeenCalledExactlyOnceWith(<any>[5, 6, 7, 8]);
    });

    it('should show an error toast and dispatch manuallyAlignDrawingsError action on manuallyAlignDrawings failure', async () => {
      const drawingCompareService = TestBed.inject(DrawingCompareService);
      jest
        .spyOn(drawingCompareService, 'manuallyAlignDrawings')
        .mockReturnValue(throwError(() => 'Manual align error'));

      actions$ = of(AnnotationsActions.manuallyAlignDrawings(<any>[5, 6, 7, 8]));
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.manualAlignDrawings$);
      expect(result.type).toEqual(AnnotationsActions.manuallyAlignDrawingsError.type);
      expect(drawingCompareService.manuallyAlignDrawings).toHaveBeenCalledExactlyOnceWith(<any>[5, 6, 7, 8]);
      expect(toastService.error).toHaveBeenCalledWith(
        'sharedAnnotationsDataAccess.drawingCompare.drawingCompareFailed'
      );
    });
  });

  describe('automaticAlignDrawings$', () => {
    it('should dispatch automaticallyAlignDrawingsSuccess action on automaticallyAlignDrawings success', async () => {
      const drawingCompareService = TestBed.inject(DrawingCompareService);
      const serviceSpy = jest
        .spyOn(drawingCompareService, 'automaticallyAlignDrawings')
        .mockReturnValue(of(<any>[1, 2, 3, 4, 5, 6]));

      actions$ = of(AnnotationsActions.automaticallyAlignDrawings('a', 'b', 1, 2, '[1,2,3,4,5]', 90));
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.automaticAlignDrawings$);
      expect(result.type).toEqual(AnnotationsActions.automaticallyAlignDrawingsSuccess.type);
      expect((result as any).matrix).toEqual([1, 2, 3, 4, 5, 6]);

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(serviceSpy).toHaveBeenCalledWith('a', 'b', 1, 2, '[1,2,3,4,5]', 90);
    });

    it('should show an error toast and dispatch an automaticallyAlignDrawingsError action on automaticallyAlignDrawings failure', async () => {
      const drawingCompareService = TestBed.inject(DrawingCompareService);
      const serviceSpy = jest
        .spyOn(drawingCompareService, 'automaticallyAlignDrawings')
        .mockReturnValue(throwError(() => 'Automatic align error'));

      actions$ = of(AnnotationsActions.automaticallyAlignDrawings('a', 'b', 1, 2));
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.automaticAlignDrawings$);
      expect(result.type).toEqual(AnnotationsActions.automaticallyAlignDrawingsError.type);
      expect(serviceSpy).toHaveBeenCalledExactlyOnceWith('a', 'b', 1, 2, null, 0);
      expect(toastService.error).toHaveBeenCalledWith(
        'sharedAnnotationsDataAccess.drawingCompare.drawingCompareFailed'
      );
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

    it('should update takeoffId on a found group and its annotations', async () => {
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

      actions$ = of(
        AnnotationsActions.linkAnnotationGroup({ groupId: 'payload-group-id', takeoffId: 'payload-takeoff-id' })
      );
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.linkAnnotationGroup$);
      expect(result.type).toEqual(AnnotationsActions.linkedAnnotationGroupsPersistenceRequiresHandling.type);
      expect((result as any).data).toEqual({
        groupsToCreate: [],
        actionType: ActionType.linkGroup,
        groupsToUpdate: [
          {
            id: 'payload-group-id',
            estimateLineItemId: 'payload-takeoff-id',
            annotations: [
              { id: 'id0', takeoffId: 'payload-takeoff-id' },
              { id: 'id1', takeoffId: 'payload-takeoff-id' },
            ],
          },
        ],
        groupIdsToDelete: [],
        takeoffIdsToDelete: [],
      });

      // it should not modify existing reference because that would be mutating state
      expect(existingGroup.estimateLineItemId).toBeFalsy();
    });
  });

  describe('unlinkTakeoff$', () => {
    it('should dispatch unlinkTakeoffsSuccess action on success', async () => {
      const unlinkTakeoffIds: UnlinkTakeoffId[] = [
        { takeoffId: 'takeoff_Id1', groupId: 'group_Id1' },
        { takeoffId: 'takeoff_Id2', groupId: 'group_Id2' },
      ];

      const payload = {
        unlinkTakeoffIds: unlinkTakeoffIds,
      };

      const expectedUnlinkTakeoffIds: UnlinkTakeoffId[] = [...unlinkTakeoffIds];

      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = jest.spyOn(annotationsService, 'unlinkTakeoffs').mockReturnValue(of(expectedUnlinkTakeoffIds));

      actions$ = of(AnnotationsActions.unlinkTakeoffs(payload));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.unlinkTakeoff$);
      expect(result.type).toEqual(AnnotationsActions.unlinkTakeoffsSuccess.type);
      expect((result as any).unlinkTakeoffIds).toEqual(expectedUnlinkTakeoffIds);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should dispatch unlinkTakeoffsError action on failure', async () => {
      annotationsService = TestBed.inject(AnnotationsService);

      const serviceSpy = jest.spyOn(annotationsService, 'unlinkTakeoffs').mockReturnValue(throwError(() => 'error'));
      const unlinkTakeoffIds: UnlinkTakeoffId[] = [
        { takeoffId: 'takeoff_Id1', groupId: 'group_Id1' },
        { takeoffId: 'takeoff_Id2', groupId: 'group_Id2' },
      ];

      const payload = {
        unlinkTakeoffIds: unlinkTakeoffIds,
      };
      actions$ = of(AnnotationsActions.unlinkTakeoffs(payload));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.unlinkTakeoff$);
      expect(result.type).toEqual(AnnotationsActions.unlinkTakeoffsError.type);
      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(stateService.notifyActiveAnnotationsUpdated).not.toHaveBeenCalled();
    });
  });

  describe('updateDescriptionsByTakeoffIds$', () => {
    it('should dispatch updateDescriptionsByTakeoffIdsSuccess on success and descriptions were updates on server', async () => {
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
      const annotationServiceUpdateDescriptionsSpy = jest
        .spyOn(annotationsService, 'updateDescriptionByTakeoffIds')
        .mockReturnValue(of(true));

      actions$ = of(AnnotationsActions.updateDescriptionsByTakeoffIds(descriptionsByTakeoffIds));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      const result = await firstValueFrom(annotationsEffects.updateDescriptionsByTakeoffIds$);
      expect(result.type).toEqual(AnnotationsActions.updateDescriptionsByTakeoffIdsSuccess.type);
      expect((result as any).payload).toEqual(descriptionsByTakeoffIds);
      expect(annotationServiceUpdateDescriptionsSpy).toHaveBeenCalledExactlyOnceWith(descriptionsByTakeoffIds);
      expect(stateService.notifyActiveAnnotationsUpdated).toHaveBeenCalled();
    });

    it('should dispatch updateDescriptionsByTakeoffIdsError on success and descriptions were NOT updates on server', async () => {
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
      const annotationServiceUpdateDescriptionsSpy = jest
        .spyOn(annotationsService, 'updateDescriptionByTakeoffIds')
        .mockReturnValue(of(false));

      actions$ = of(AnnotationsActions.updateDescriptionsByTakeoffIds(descriptionsByTakeoffIds));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.updateDescriptionsByTakeoffIds$);
      expect(result.type).toEqual(AnnotationsActions.updateDescriptionsByTakeoffIdsError.type);
      expect(annotationServiceUpdateDescriptionsSpy).toHaveBeenCalledExactlyOnceWith(descriptionsByTakeoffIds);
      expect(stateService.notifyActiveAnnotationsUpdated).not.toHaveBeenCalled();
    });

    it('should dispatch updateDescriptionsByTakeoffIdsError action on failure update descriptions on server', async () => {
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
      const annotationServiceUpdateDescriptionsSpy = jest
        .spyOn(annotationsService, 'updateDescriptionByTakeoffIds')
        .mockReturnValue(throwError(() => 'error'));

      actions$ = of(AnnotationsActions.updateDescriptionsByTakeoffIds(descriptionsByTakeoffIds));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const result = await firstValueFrom(annotationsEffects.updateDescriptionsByTakeoffIds$);
      expect(result.type).toEqual(AnnotationsActions.updateDescriptionsByTakeoffIdsError.type);
      expect(annotationServiceUpdateDescriptionsSpy).toHaveBeenCalledExactlyOnceWith(descriptionsByTakeoffIds);
      expect(stateService.notifyActiveAnnotationsUpdated).not.toHaveBeenCalled();
    });
  });

  describe('updateAnnotationStyles$', () => {
    const jobId = 'job-id';
    const stylesMap = { oldStyleId: 'newStyleId' };
    const updatedAnnotationGroupIds = ['annotation-group-1', 'annotation-group-2'];

    it('should dispatch updateAnnotationStylesSuccess when styles are correctly updated', async () => {
      const annotationService = TestBed.inject(AnnotationsService);
      const updateAnnotationStylesSpy = jest.spyOn(annotationService, 'updateAnnotationStyles').mockReturnValue(
        of({
          annotationGroupIds: updatedAnnotationGroupIds,
          stylesMap: stylesMap,
        })
      );

      actions$ = of(AnnotationsActions.updateAnnotationStyles({ jobId, stylesMap }));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      const result = await firstValueFrom(annotationsEffects.updateAnnotationsStyles$);
      expect(result.type).toEqual(AnnotationsActions.updateAnnotationStylesSuccess.type);
      expect((result as any).updatedAnnotationGroupIds).toEqual(updatedAnnotationGroupIds);
      expect((result as any).stylesMap).toEqual(stylesMap);
      expect(updateAnnotationStylesSpy).toHaveBeenCalledExactlyOnceWith(jobId, stylesMap);
    });

    it('should dispatch updateAnnotationStylesFailure when styles are not updated due to an error', fakeAsync(() => {
      const actionsSubject = new ReplaySubject<any>(1);
      actions$ = actionsSubject.asObservable();

      const error = new Error('Failed to update annotation styles');
      const annotationService = TestBed.inject(AnnotationsService);
      jest.spyOn(annotationService, 'updateAnnotationStyles').mockImplementation(() => {
        return throwError(() => error);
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

  describe('deleteAnnotationGroupsByItemIds$', () => {
    it('should call deleteAnnotationGroupsByItemIds and dispatch deleteAnnotationGroupsByItemIdsSuccess() action when service result is valid', async () => {
      actions$ = of(AnnotationsActions.deleteAnnotationGroupsByItemIds(['lineItemId']));
      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = jest.spyOn(annotationsService, 'deleteAnnotationGroupsByItemIds').mockReturnValue(of(true));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      const result = await firstValueFrom(annotationsEffects.deleteAnnotationGroupsByItemIds$);
      expect(result.type).toEqual(AnnotationsActions.deleteAnnotationGroupsByItemIdsSuccess.type);
      expect((result as any).payload).toEqual(['lineItemId']);
      expect(serviceSpy).toHaveBeenCalledExactlyOnceWith(['lineItemId']);
    });

    it('should call deleteAnnotationGroupsByItemIds$ method and dispatch deleteAnnotationGroupsByItemIdsError when the service errors', async () => {
      actions$ = of(AnnotationsActions.deleteAnnotationGroupsByItemIds(['lineItemId']));
      annotationsService = TestBed.inject(AnnotationsService);

      const serviceSpy = jest
        .spyOn(annotationsService, 'deleteAnnotationGroupsByItemIds')
        .mockReturnValue(throwError(() => 'Delete annotations error'));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      const result = await firstValueFrom(annotationsEffects.deleteAnnotationGroupsByItemIds$);
      expect(result.type).toEqual(AnnotationsActions.deleteAnnotationGroupsByItemIdsError.type);
      expect(serviceSpy).toHaveBeenCalledExactlyOnceWith(['lineItemId']);
    });
  });
  describe('deleteAnnotationGroupsByItemIdsFromTypical$', () => {
    it('should call deleteAnnotationGroupsByItemIds and dispatch both success action and event when service call succeeds', async () => {
      const lineItemId = 'lineItemId';
      const typicalHeaderId = 'typicalHeaderId';
      actions$ = of(AnnotationsActions.deleteAnnotationGroupsByItemIdsFromTypical([ lineItemId ], typicalHeaderId));

      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = jest
        .spyOn(annotationsService, 'deleteAnnotationGroupsByItemIds')
        .mockReturnValue(of(undefined));
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const results = await firstValueFrom(
        annotationsEffects.deleteAnnotationGroupsByItemIdsFromTypical$.pipe(toArray())
      );
      expect(results).toEqual([
        AnnotationsActions.deleteAnnotationGroupsByItemIdsFromTypicalSuccess([lineItemId], typicalHeaderId),
        AnnotationEvents.deleteAnnotationGroupsByItemIdsFromTypicalSuccess([lineItemId], typicalHeaderId),
      ]);
      expect(serviceSpy).toHaveBeenCalledWith(['lineItemId']);
    });

    it('should call deleteAnnotationGroupsByItemIds and dispatch both error action and event when service call fails', async () => {
      const lineItemId = 'lineItemId';
      const typicalHeaderId = 'typicalHeaderId';
      actions$ = of(AnnotationsActions.deleteAnnotationGroupsByItemIdsFromTypical([lineItemId], typicalHeaderId));

      annotationsService = TestBed.inject(AnnotationsService);
      const serviceSpy = jest
        .spyOn(annotationsService, 'deleteAnnotationGroupsByItemIds')
        .mockReturnValue(throwError(() => 'Delete annotations error'));
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const results = await firstValueFrom(
        annotationsEffects.deleteAnnotationGroupsByItemIdsFromTypical$.pipe(toArray())
      );
      expect(results).toEqual([
        AnnotationsActions.deleteAnnotationGroupsByItemIdsFromTypicalError(),
        AnnotationEvents.deleteAnnotationGroupsByItemIdsFromTypicalError(),
      ]);
      expect(serviceSpy).toHaveBeenCalledWith([lineItemId]);
    });
  });

  describe('setOrderAndSaveAnnotationGroups$', () => {
    it(`should return empty observable when annotation groups is empty list`, () => {
      const annotationFacade = TestBed.inject(AnnotationsFacade);
      annotationFacade.annotationGroups$ = of([]);
      annotationFacade.maxOrder$ = of(0);
      annotationFacade.minOrder$ = of(0);

      actions$ = hot('a', { a: AnnotationsActions.setOrderAndSaveAnnotationGroups([], 'front') });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.setOrderAndSaveAnnotationGroups$).toBeObservable(hot('-', {}));
    });

    it('should set order as maxOrder + 1 for each annotation group when order direction = "front"', () => {
      const annotationGroups: AnnotationGroup[] = [
        { id: 'group1', order: 1 } as AnnotationGroup,
        { id: 'group2', order: 2 } as AnnotationGroup,
      ];

      const annotationFacade = TestBed.inject(AnnotationsFacade);
      annotationFacade.annotationGroups$ = of(annotationGroups);
      annotationFacade.maxOrder$ = of(3);
      annotationFacade.minOrder$ = of(1);

      actions$ = hot('a', {
        a: AnnotationsActions.setOrderAndSaveAnnotationGroups(['group1', 'group2', 'group3'], 'front'),
      });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: { id: 'group1', order: 4 } as AnnotationGroup,
          crudOperation: CrudOperation.save,
          actionType: ActionType.setOrder,
        },
        {
          annotationGroup: { id: 'group2', order: 5 } as AnnotationGroup,
          crudOperation: CrudOperation.save,
          actionType: ActionType.setOrder,
        },
      ];

      expect(annotationsEffects.setOrderAndSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveAnnotationGroups(annotationGroupSaveObjects) })
      );
    });

    it('should set order as minOrder - 1 for each annotation group when order direction = "back"', () => {
      const annotationGroups: AnnotationGroup[] = [
        { id: 'group1', order: 1 } as AnnotationGroup,
        { id: 'group2', order: 2 } as AnnotationGroup,
      ];

      const annotationFacade = TestBed.inject(AnnotationsFacade);
      annotationFacade.annotationGroups$ = of(annotationGroups);
      annotationFacade.maxOrder$ = of(3);
      annotationFacade.minOrder$ = of(1);

      actions$ = hot('a', {
        a: AnnotationsActions.setOrderAndSaveAnnotationGroups(['group1', 'group2', 'group3'], 'back'),
      });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: { id: 'group1', order: 0 } as AnnotationGroup,
          crudOperation: CrudOperation.save,
          actionType: ActionType.setOrder,
        },
        {
          annotationGroup: { id: 'group2', order: -1 } as AnnotationGroup,
          crudOperation: CrudOperation.save,
          actionType: ActionType.setOrder,
        },
      ];

      expect(annotationsEffects.setOrderAndSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveAnnotationGroups(annotationGroupSaveObjects) })
      );
    });

    it('should switch order with next annotation group when order direction = "forward"', () => {
      const annotationGroups: AnnotationGroup[] = [
        { id: 'group1', order: 1 } as AnnotationGroup,
        { id: 'group2', order: 2 } as AnnotationGroup,
        { id: 'group3', order: 3 } as AnnotationGroup,
      ];

      const annotationFacade = TestBed.inject(AnnotationsFacade);
      annotationFacade.annotationGroups$ = of(annotationGroups);
      annotationFacade.maxOrder$ = of(3);
      annotationFacade.minOrder$ = of(1);

      actions$ = hot('a', {
        a: AnnotationsActions.setOrderAndSaveAnnotationGroups(['group2', 'group1'], 'forward'),
      });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: { id: 'group1', order: 2 } as AnnotationGroup,
          crudOperation: CrudOperation.save,
          actionType: ActionType.setOrder,
        },
        {
          annotationGroup: { id: 'group3', order: 1 } as AnnotationGroup,
          crudOperation: CrudOperation.save,
          actionType: ActionType.setOrder,
        },
        {
          annotationGroup: { id: 'group2', order: 3 } as AnnotationGroup,
          crudOperation: CrudOperation.save,
          actionType: ActionType.setOrder,
        },
      ];

      expect(annotationsEffects.setOrderAndSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveAnnotationGroups(annotationGroupSaveObjects) })
      );
    });

    it('should switch order with previous annotation group when order direction = "backward"', () => {
      const annotationGroups: AnnotationGroup[] = [
        { id: 'group1', order: 1 } as AnnotationGroup,
        { id: 'group2', order: 2 } as AnnotationGroup,
        { id: 'group3', order: 3 } as AnnotationGroup,
      ];

      const annotationFacade = TestBed.inject(AnnotationsFacade);
      annotationFacade.annotationGroups$ = of(annotationGroups);
      annotationFacade.maxOrder$ = of(3);
      annotationFacade.minOrder$ = of(1);

      actions$ = hot('a', {
        a: AnnotationsActions.setOrderAndSaveAnnotationGroups(['group2', 'group3'], 'backward'),
      });
      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: { id: 'group2', order: 1 } as AnnotationGroup,
          crudOperation: CrudOperation.save,
          actionType: ActionType.setOrder,
        },
        {
          annotationGroup: { id: 'group1', order: 3 } as AnnotationGroup,
          crudOperation: CrudOperation.save,
          actionType: ActionType.setOrder,
        },
        {
          annotationGroup: { id: 'group3', order: 2 } as AnnotationGroup,
          crudOperation: CrudOperation.save,
          actionType: ActionType.setOrder,
        },
      ];

      expect(annotationsEffects.setOrderAndSaveAnnotationGroups$).toBeObservable(
        hot('a', { a: AnnotationsActions.saveAnnotationGroups(annotationGroupSaveObjects) })
      );
    });
  });

  describe('ngrxOnInitEffects', () => {
    let store: Store<AnnotationsPartialState>;

    beforeEach(() => {
      store = TestBed.inject(Store);
      jest.spyOn(store, 'dispatch').mockImplementation();
    });

    it('should update the annotation filter categories', () => {
      const annotationGroups = [] as AnnotationGroup[];
      annotationsFacade.filterableAnnotationGroups$ = of(annotationGroups);

      annotationEffects = TestBed.inject(AnnotationsEffects);
      annotationEffects.ngrxOnInitEffects();

      expect(store.dispatch).toHaveBeenCalledWith(updateAnnotationFilterCategories(annotationGroups));
    });

    it('should reset base filters on estimate change', () => {
      const selectedEstimateId$ = new BehaviorSubject<string>(null);
      jest.spyOn(estimatesApi, 'selectedEstimateId$', 'get').mockReturnValue(selectedEstimateId$);

      annotationEffects = TestBed.inject(AnnotationsEffects);
      annotationEffects.ngrxOnInitEffects();

      expect(store.dispatch).toHaveBeenCalledWith(updateAnnotationBaseFilters(new AnnotationFilterState()));
      expect(store.dispatch).toHaveBeenCalledTimes(1);

      selectedEstimateId$.next('estimate-id1');
      expect(store.dispatch).toHaveBeenCalledTimes(2);

      selectedEstimateId$.next('estimate-id1');
      expect(store.dispatch).toHaveBeenCalledTimes(2); // same estimate id, no need to reset

      selectedEstimateId$.next('estimate-id2');
      expect(store.dispatch).toHaveBeenCalledTimes(3);
    });
  });
  describe('commitPendingAnnotationGroupById$', () => {
    it('should call patch function and dispatch commitPendingAnnotationGroups when pending group exists', async () => {
      const groupId = 'test-group-id';
      const pendingGroup: AnnotationGroup = {
        id: groupId,
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        annotations: [<any>{ id: 'test-annotation' }],
        order: 1,
      };

      const patchFn = jest.fn((group: AnnotationGroup) => {
        group.estimateLineItemId = 'new-line-item';
      });

      annotationsFacade.pendingAnnotationGroupsById$ = of({
        [groupId]: pendingGroup,
      });

      actions$ = of(AnnotationsActions.commitPendingAnnotationGroupById(groupId, patchFn));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      const result = await firstValueFrom(annotationsEffects.commitPendingAnnotationGroupById$);

      expect(patchFn).toHaveBeenCalled();
      expect(result.type).toEqual(AnnotationsActions.commitPendingAnnotationGroups.type);
      expect((result as any).groups.length).toEqual(1);
      const patchedGroup = (result as any).groups[0];
      expect(patchedGroup).not.toBe(pendingGroup);
      expect(patchedGroup.id).toEqual(groupId);
      expect(patchedGroup.estimateLineItemId).toEqual('new-line-item');
    });

    it('should return EMPTY when pending group does not exist', () => {
      const groupId = 'non-existent-group-id';
      const patchFn = jest.fn();

      annotationsFacade.pendingAnnotationGroupsById$ = of({});
      jest.spyOn(console, 'error').mockImplementation(() => {});

      actions$ = hot('a', { a: AnnotationsActions.commitPendingAnnotationGroupById(groupId, patchFn) });

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      expect(annotationsEffects.commitPendingAnnotationGroupById$).toBeObservable(hot('-'));
      expect(patchFn).not.toHaveBeenCalled();
    });
  });

  describe('commitPendingAnnotationGroupsByMultiPageId$', () => {
    it('should dispatch commitPendingAnnotationGroups with filtered groups when groups with matching multiPageId exist', async () => {
      const multiPageId = 'test-multipage-id';
      const pendingGroups: { [id: string]: AnnotationGroup } = {
        group1: {
          id: 'group1',
          drawingId: 'drawing1',
          estimateId: 'estimate1',
          estimateLineItemId: '',
          multiPageId: multiPageId,
          annotations: [<any>{ id: 'annotation1' }],
          order: 1,
        },
        group2: {
          id: 'group2',
          drawingId: 'drawing1',
          estimateId: 'estimate1',
          estimateLineItemId: '',
          multiPageId: 'different-multipage-id',
          annotations: [<any>{ id: 'annotation2' }],
          order: 2,
        },
        group3: {
          id: 'group3',
          drawingId: 'drawing2',
          estimateId: 'estimate1',
          estimateLineItemId: '',
          multiPageId: multiPageId,
          annotations: [<any>{ id: 'annotation3' }],
          order: 3,
        },
      };
      const expectedGroups = [pendingGroups['group1'], pendingGroups['group3']];

      annotationsFacade.pendingAnnotationGroupsById$ = of(pendingGroups);
      actions$ = of(AnnotationsActions.commitPendingAnnotationGroupsByMultiPageId(multiPageId));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);
      const result = await firstValueFrom(annotationsEffects.commitPendingAnnotationGroupsByMultiPageId$);

      expect(result.type).toEqual(AnnotationsActions.commitPendingAnnotationGroups.type);
      expect(result.groups).toEqual(expectedGroups);
      expect(result.groups.length).toEqual(2);
      expect(result.groups.every((group) => group.multiPageId === multiPageId)).toBe(true);
    });
    it('should return EMPTY when no groups with matching multiPageId exist', () => {
      const multiPageId = 'non-existent-multipage-id';
      const pendingGroups: { [id: string]: AnnotationGroup } = {
        group1: {
          id: 'group1',
          drawingId: 'drawing1',
          estimateId: 'estimate1',
          multiPageId: 'different-id-1',
          estimateLineItemId: '',
          annotations: [<any>{ id: 'annotation1' }],
          order: 1,
        },
        group2: {
          id: 'group2',
          drawingId: 'drawing1',
          estimateId: 'estimate1',
          multiPageId: 'different-id-2',
          estimateLineItemId: '',
          annotations: [<any>{ id: 'annotation2' }],
          order: 2,
        },
      };

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      annotationsFacade.pendingAnnotationGroupsById$ = of(pendingGroups);

      actions$ = of(AnnotationsActions.commitPendingAnnotationGroupsByMultiPageId(multiPageId));

      const annotationsEffects = TestBed.inject(AnnotationsEffects);

      const subscription = annotationsEffects.commitPendingAnnotationGroupsByMultiPageId$.subscribe();
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        `Failed to find pending annotation group by multi page id: ${multiPageId}`
      );
      subscription.unsubscribe();
      consoleErrorSpy.mockRestore();
    });
  });
});
