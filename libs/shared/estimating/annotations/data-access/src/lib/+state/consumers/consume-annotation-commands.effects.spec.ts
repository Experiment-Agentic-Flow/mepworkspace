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
import { Observable, of } from 'rxjs';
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

    annotationsFacadeStub = MockService(AnnotationsFacade);
    annotationsFacadeStub.drawingId$ = of('drawing-123');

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

  describe('syncDeletedAnnotationGroups$', () => {
    it('should show delete success toast message on syncDeletedAnnotationGroups action', () => {
      const successMessage = 'delete success message';
      const args = 'sharedAnnotationsDataAccess.deleteTakeoff.successDelete';
      const translateSpy = jest.spyOn(translocoServiceStub, 'translate').mockReturnValue(successMessage);

      const deletedAnnotationGroupIds = ['test-id'];
      actions$ = hot('a', {
        a: AnnotationCommands.syncDeletedAnnotationGroups(deletedAnnotationGroupIds),
      });

      expect(effects.syncDeletedAnnotationGroups$).toSatisfyOnFlush(() => {
        expect(mepToastServiceStub.success).toHaveBeenCalledExactlyOnceWith(successMessage);
        expect(translateSpy).toHaveBeenCalledExactlyOnceWith(args);
      });
    });
  });

  describe('broadcastedLinkAnnotationSuccess$', () => {
    it('should show link success toast message on broadcastedLinkAnnotationSuccess action', () => {
      const successMessage = 'link success message';
      const args = 'sharedAnnotationsDataAccess.linkAnnotation.successLink';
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
      const args = 'sharedAnnotationsDataAccess.unlinkAnnotation.successUnlink';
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

  describe('saveAnnotationGroups$', () => {
    it('should dispatch saveAnnotationGroups action from AnnotationCommands', () => {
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
        a: AnnotationCommands.saveAnnotationGroups(annotationGroupSaveObject),
      });

      const expected = hot('a', {
        a: AnnotationActions.saveAnnotationGroups(annotationGroupSaveObject),
      });

      expect(effects.saveAnnotationGroups$).toBeObservable(expected);
    });
  });

  describe('deleteAnnotationGroupsByItemIdsFromTypical$', () => {
    it('should dispatch deleteAnnotationGroupsByItemIdsFromTypical action from AnnotationCommands', () => {
      const deletedLineItemIdsWithLinkedAnnotations = ['id1', 'id2'];

      actions$ = hot('a', {
        a: AnnotationCommands.deleteAnnotationGroupsByItemIdsFromTypical(deletedLineItemIdsWithLinkedAnnotations),
      });

      const expected = hot('a', {
        a: AnnotationActions.deleteAnnotationGroupsByItemIdsFromTypical(deletedLineItemIdsWithLinkedAnnotations),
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
    it('should reload annotation groups with the current drawing ID from the facade', () => {
      const drawingId = 'drawing-123';
      annotationsFacadeStub.drawingId$ = of(drawingId);
      actions$ = hot('a', {
        a: AnnotationCommands.reloadAnnotationGroups(),
      });
      let expected = hot('a', {
        a: AnnotationActions.loadDrawingAnnotations(drawingId),
      });

      expect(effects.reloadAnnotationGroups$).toBeObservable(expected);
    });
  });

  describe('editTypicalSuccess$', () => {
    it('should dispatch editTypicalSuccess action when deletedAnnotationGroupIds is not empty', () => {
      const deletedAnnotationGroupIds = ['group1', 'group2'];

      actions$ = hot('a', {
        a: AnnotationCommands.editTypicalSuccess(deletedAnnotationGroupIds),
      });

      const expected = hot('a', {
        a: AnnotationActions.editTypicalSuccess(deletedAnnotationGroupIds),
      });

      expect(effects.editTypicalSuccess$).toBeObservable(expected);
    });

    it('should not dispatch any action when deletedAnnotationGroupIds is empty', () => {
      const emptyIds: string[] = [];

      actions$ = hot('a', {
        a: AnnotationCommands.editTypicalSuccess(emptyIds),
      });

      // Should not emit any actions
      const expected = hot('-');

      expect(effects.editTypicalSuccess$).toBeObservable(expected);
    });
  });
});
