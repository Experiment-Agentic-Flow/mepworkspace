import { TestBed } from '@angular/core/testing';
import { AnnotationCommands } from '@hcworkspace/shared/estimating/annotations/api';
import {
  AnnotationGroupSaveObject,
  CrudOperation,
  UnlinkTakeoffId,
} from '@hcworkspace/shared/estimating/annotations/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { getTestScheduler, hot } from 'jasmine-marbles';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, Observable } from 'rxjs';
import { ConsumeAnnotationCommandsEffects } from './consume-annotation-commands.effects';
import * as AnnotationActions from '../annotations.actions';

describe('ConsumeAnnotationCommandsEffects', () => {
  let actions$: Observable<Action>;
  let effects: ConsumeAnnotationCommandsEffects;
  let mepToastServiceStub: MepToastService;
  let broadcastServiceStub: BroadcastService;
  let translocoServiceStub: TranslocoService;

  beforeEach(() => {
    broadcastServiceStub = MockService(BroadcastService);
    spyOnAllFunctions(broadcastServiceStub);

    mepToastServiceStub = MockService(MepToastService);
    spyOnAllFunctions(mepToastServiceStub);

    translocoServiceStub = MockService(TranslocoService);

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
      const translateSpy = spyOn(translocoServiceStub, 'translate').withArgs(args).and.returnValue(successMessage);

      const deletedAnnotationGroupIds = ['test-id'];
      actions$ = hot('a', {
        a: AnnotationCommands.syncDeletedAnnotationGroups(deletedAnnotationGroupIds),
      });

      effects.syncDeletedAnnotationGroups$.subscribe();
      getTestScheduler().flush();

      expect(mepToastServiceStub.success).toHaveBeenCalledOnceWith(successMessage);
      expect(translateSpy).toHaveBeenCalledOnceWith(args);
    });
  });

  describe('broadcastedLinkAnnotationSuccess$', () => {
    it('should show link success toast message on broadcastedLinkAnnotationSuccess action', () => {
      const successMessage = 'link success message';
      const args = 'sharedAnnotationsDataAccess.linkAnnotation.successLink';
      const translateSpy = spyOn(translocoServiceStub, 'translate').withArgs(args).and.returnValue(successMessage);

      actions$ = hot('a', {
        a: AnnotationCommands.syncLinkedAnnotationGroup(
          'test-estimateLineItemId',
          'test-annotationGroupId',
          'test-description'
        ),
      });

      effects.syncLinkedAnnotationGroup$.subscribe();
      getTestScheduler().flush();

      expect(mepToastServiceStub.success).toHaveBeenCalledOnceWith(successMessage);
      expect(translateSpy).toHaveBeenCalledOnceWith(args);
    });
  });

  describe('broadcastedUnlinkAnnotationSuccess$', () => {
    it('should show unlink annotation success toast message on AnnotationCommands.syncUnlinkedAnnotationGroup action', () => {
      const successMessage = 'unlink annotation success message';
      const args = 'sharedAnnotationsDataAccess.unlinkAnnotation.successUnlink';
      const translateSpy = spyOn(translocoServiceStub, 'translate').withArgs(args).and.returnValue(successMessage);
      const unlinkTakeoffIds: UnlinkTakeoffId[] = [
        { takeoffId: 'takeoff_Id1', groupId: 'group_Id1' },
        { takeoffId: 'takeoff_Id2', groupId: 'group_Id2' },
      ];
      actions$ = hot('a', {
        a: AnnotationCommands.syncUnlinkedAnnotationGroup(unlinkTakeoffIds),
      });

      effects.syncUnlinkedAnnotationGroup$.subscribe();
      getTestScheduler().flush();

      expect(mepToastServiceStub.success).toHaveBeenCalledOnceWith(successMessage);
      expect(translateSpy).toHaveBeenCalledOnceWith(args);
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
        a: AnnotationCommands.deleteAnnotationGroupsByItemIdsFromTypical(deletedLineItemIdsWithLinkedAnnotations)
      });
  
      const expected = hot('a', {
        a: AnnotationActions.deleteAnnotationGroupsByItemIdsFromTypical(deletedLineItemIdsWithLinkedAnnotations)
      });
  
      expect(effects.deleteAnnotationGroupsByItemIdsFromTypical$).toBeObservable(expected);
    });
  });
});
