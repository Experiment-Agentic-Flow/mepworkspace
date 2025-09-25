import { TestBed } from '@angular/core/testing';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  CrudOperation,
  UnlinkTakeoffId,
} from '@hcworkspace/shared/estimating/annotations/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { firstValueFrom, Observable, of } from 'rxjs';
import * as AnnotationActions from '../annotations.actions';
import { AnnotationsFacade } from '../annotations.facade';
import { ConsumeAnnotationCommandsEffects } from './consume-annotation-commands.effects';

describe('ConsumeAnnotationCommandsEffects', () => {
  let actions$: Observable<Action>;
  let effects: ConsumeAnnotationCommandsEffects;
  let mepToastServiceStub: MepToastService;
  let broadcastServiceStub: BroadcastService;
  let translocoServiceStub: TranslocoService;
  let annotationsFacadeStub: AnnotationsFacade;

  beforeEach(() => {
    broadcastServiceStub = MockService(BroadcastService);
    spyOnAllFunctions(broadcastServiceStub);

    mepToastServiceStub = MockService(MepToastService);
    spyOnAllFunctions(mepToastServiceStub);

    translocoServiceStub = MockService(TranslocoService);

    annotationsFacadeStub = MockService(AnnotationsFacade, {
      drawingId$: of('drawing-123'),
      resetCurrentAnnotationGroup: jest.fn(),
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        ConsumeAnnotationCommandsEffects,
        { provide: MepToastService, useValue: mepToastServiceStub },
        { provide: BroadcastService, useValue: broadcastServiceStub },
        { provide: TranslocoService, useValue: translocoServiceStub },
        { provide: AnnotationsFacade, useValue: annotationsFacadeStub },
        provideMockStore({}),
        provideMockActions(() => actions$),
      ],
    });
    effects = TestBed.inject(ConsumeAnnotationCommandsEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('broadcastedLinkAnnotationSuccess$', () => {
    it('should show link success toast message on broadcastedLinkAnnotationSuccess action', () => {
      const successMessage = 'link success message';
      const args = 'sharedAnnotationsDataAccess.linkItemToAnnotation.successLink';
      const translateSpy = jest.spyOn(translocoServiceStub, 'translate').mockReturnValue(successMessage);

      actions$ = hot('a', {
        a: AnnotationCommands.syncLinkedAnnotationGroup(
          'test-estimateLineItemId',
          'test-annotationGroupId',
          'test-description'
        ),
      });

      expect(effects.syncLinkedAnnotationGroup$).toSatisfyOnFlush(() => {
        expect(mepToastServiceStub.success).toHaveBeenCalledExactlyOnceWith(successMessage);
        expect(translateSpy).toHaveBeenCalledExactlyOnceWith(args);
      });
    });
  });

  describe('broadcastedUnlinkAnnotationSuccess$', () => {
    it('should show unlink annotation success toast message on AnnotationCommands.syncUnlinkedAnnotationGroup action', () => {
      const successMessage = 'unlink annotation success message';
      const args = 'sharedAnnotationsDataAccess.unlinkItemFromAnnotation.successUnlink';
      const translateSpy = jest.spyOn(translocoServiceStub, 'translate').mockReturnValue(successMessage);
      const unlinkTakeoffIds: UnlinkTakeoffId[] = [
        { takeoffId: 'takeoff_Id1', groupId: 'group_Id1' },
        { takeoffId: 'takeoff_Id2', groupId: 'group_Id2' },
      ];
      actions$ = hot('a', {
        a: AnnotationCommands.syncUnlinkedAnnotationGroup(unlinkTakeoffIds),
      });

      expect(effects.syncUnlinkedAnnotationGroup$).toSatisfyOnFlush(() => {
        expect(mepToastServiceStub.success).toHaveBeenCalledExactlyOnceWith(successMessage);
        expect(translateSpy).toHaveBeenCalledExactlyOnceWith(args);
      });
    });
  });

  describe('syncSaveAnnotationGroupsSuccess$', () => {
    it('should dispatch saveAnnotationGroupsSuccess action from AnnotationCommands', () => {
      const annotationGroupSaveObject = [
        {
          annotationGroup: { user: { id: '', name: '' } },
          crudOperation: CrudOperation.save,
        },
        {
          annotationGroup: { user: { id: '', name: '' } },
          crudOperation: CrudOperation.save,
        },
      ] as AnnotationGroupSaveObject[];

      actions$ = hot('a', {
        a: AnnotationCommands.syncSaveAnnotationGroupsSuccess(annotationGroupSaveObject),
      });

      const expected = hot('a', {
        a: AnnotationActions.saveAnnotationGroupsSuccess(annotationGroupSaveObject),
      });

      expect(effects.syncSaveAnnotationGroupsSuccess$).toBeObservable(expected);
    });
  });

  describe('deleteAnnotationGroupsByItemIdsFromTypical$', () => {
    it('should dispatch deleteAnnotationGroupsByItemIdsFromTypical action from AnnotationCommands', () => {
      const deletedLineItemIdsWithLinkedAnnotations = ['id1', 'id2'];
      const typicalHeaderId = 'typicalHeaderId';

      actions$ = hot('a', {
        a: AnnotationCommands.deleteAnnotationGroupsByItemIdsFromTypical(deletedLineItemIdsWithLinkedAnnotations, typicalHeaderId),
      });

      const expected = hot('a', {
        a: AnnotationActions.deleteAnnotationGroupsByItemIdsFromTypical(deletedLineItemIdsWithLinkedAnnotations, typicalHeaderId),
      });

      expect(effects.deleteAnnotationGroupsByItemIdsFromTypical$).toBeObservable(expected);
    });
  });

  describe('updateAnnotationGroupsUpdateTakeoffSagaSuccess$', () => {
    it('should notify active annotations updated and dispatch updateAnnotationGroupsUpdateTakeoffSagaSuccess action', () => {
      const payload: AnnotationGroupSaveObject[] = [
        {
          annotationGroup: {
            id: 'annotationGroup1',
            estimateId: 'estimate1',
            estimateLineItemId: 'lineItem1',
            annotations: [],
            drawingId: 'drawing1',
            order: 0,
          } as AnnotationGroup,
          crudOperation: CrudOperation.save,
          actionType: ActionType.updateLinkedView,
        },
      ];

      actions$ = hot('a', {
        a: AnnotationCommands.updateAnnotationGroupsUpdateTakeoffSagaSuccess(payload),
      });

      expect(effects.updateAnnotationGroupsUpdateTakeoffSagaSuccess$).toSatisfyOnFlush(() => {
        expect(effects.updateAnnotationGroupsUpdateTakeoffSagaSuccess$).toBeObservable(
          hot('a', {
            a: AnnotationActions.updateAnnotationGroupsUpdateTakeoffSagaSuccess(payload),
          })
        );
      });
    });
  });

  describe('reloadAnnotationGroups$', () => {
    it('should reload annotation groups with the current drawing ID from the facade', async () => {
      annotationsFacadeStub.drawingId$ = of('drawing-123');
      actions$ = of(AnnotationCommands.reloadAnnotationGroups());

      effects = TestBed.inject(ConsumeAnnotationCommandsEffects);
      const result = await firstValueFrom(effects.reloadAnnotationGroups$);

      expect(result.type).toEqual(AnnotationActions.loadDrawingAnnotations.type);
      expect(result.drawingId).toEqual('drawing-123');
      expect(annotationsFacadeStub.resetCurrentAnnotationGroup).toHaveBeenCalled();
    });
  });

  describe('loadAnnotationGroupsForDrawing$', () => {
    it('should dispatch loadDrawingAnnotations action with the drawing ID from the action', () => {
      const drawingId = 'drawing-456';

      actions$ = hot('a', {
        a: AnnotationCommands.loadAnnotationGroupsForDrawing(drawingId),
      });

      const expected = hot('a', {
        a: AnnotationActions.loadDrawingAnnotations(drawingId),
      });

      expect(effects.loadAnnotationGroupsForDrawing$).toBeObservable(expected);
    });
  });
});
