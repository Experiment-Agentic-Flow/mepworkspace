import { TestBed } from '@angular/core/testing';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import { AnnotationCommands, AnnotationEvents } from '@hcworkspace/shared/estimating/annotations/api';
import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  CrudOperation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingCommands } from '@hcworkspace/shared/estimating/drawings/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { BroadcastService } from '@hcworkspace/shared/utilities/broadcast-channel';
import { TranslocoService } from '@jsverse/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { Observable } from 'rxjs';
import * as SplitWindowDrawingBroadcastActions from './split-window-drawing-broadcast.actions';
import { SplitWindowDrawingBroadcastEffects } from './split-window-drawing-broadcast.effects';
import * as SplitWindowDrawingActions from './split-window-drawing.actions';

describe('SplitWindowDrawingBroadcastEffects', () => {
  let actions$: Observable<Action>;
  let effects: SplitWindowDrawingBroadcastEffects;
  let broadcastService: BroadcastService;
  let translocoService: TranslocoService;
  let mepToastService: MepToastService;

  beforeEach(() => {
    broadcastService = MockService(BroadcastService);
    spyOnAllFunctions(broadcastService);

    mepToastService = MockService(MepToastService);
    spyOnAllFunctions(mepToastService);

    translocoService = MockService(TranslocoService);
    spyOnAllFunctions(translocoService);

    TestBed.configureTestingModule({
      providers: [
        SplitWindowDrawingBroadcastEffects,
        provideMockStore({}),
        provideMockActions(() => actions$),
        {
          provide: BroadcastService,
          useValue: broadcastService,
        },
        { provide: MepToastService, useValue: mepToastService },
        { provide: TranslocoService, useValue: translocoService },
      ],
    });

    effects = TestBed.inject(SplitWindowDrawingBroadcastEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('combineWindowDrawing$', () => {
    it('should publish broadcastCombineWindowDrawing action when combineWindowDrawing action has been dispatched', () => {
      const action = SplitWindowDrawingActions.combineWindowDrawing();
      actions$ = hot('-a', { a: action });

      effects.combineWindowDrawing$.subscribe();

      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastCombineWindowDrawing()
        );
      });
    });
  });

  describe('linkLineItemAnnotation$', () => {
    it('should publish broadcastLinkLineItemAnnotation action when linkLineItemAnnotation action has been dispatched', () => {
      const linkItem = {
        measurementId: 'measurementId1',
        count: 3,
        estimateId: 'estId1',
        estimateLineItemId: 'estimateLineItemId1',
        length: 0,
        itemDescription: 'itemDescription',
        annotationSourceName: 'recepticle',
        drawingId: 'drawingId',
      };
      const action = SplitWindowDrawingActions.linkLineItemAnnotation({ linkItem });

      actions$ = hot('-a', { a: action });

      effects.linkLineItemAnnotation$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastLinkLineItemAnnotation({ linkItem })
        );
      });
    });
  });

  describe('broadcastLinkLineItemAnnotationFailed$', () => {
    it('should show failure toast message on broadcastLinkLineItemAnnotationFailed action', () => {
      const message = 'failed link message';
      const args = 'takeoffSplitWindowDataAccess.linkAnnotation.failedLink';
      const translateSpy = jest
        .spyOn(translocoService, 'translate')
        .mockImplementation((args) => {})
        .mockReturnValue(message);

      const action = SplitWindowDrawingBroadcastActions.broadcastLinkLineItemAnnotationFailed();
      actions$ = hot('-a', { a: action });

      effects.broadcastLinkLineItemAnnotationFailed$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(mepToastService.error).toHaveBeenCalledWith(message);
        expect(translateSpy).toHaveBeenCalledWith(args);
      });
    });
  });

  describe('broadcastUnlinkAnnotationFailed$', () => {
    it('should show failure toast message on SplitWindowDrawingBroadcastActions.broadcastUnlinkAnnotationFailed action', () => {
      const message = 'failed unlink annotation message';
      const args = 'takeoffSplitWindowDataAccess.unlinkAnnotation.failedUnlink';
      const translateSpy = jest
        .spyOn(translocoService, 'translate')
        .mockImplementation((args) => {})
        .mockReturnValue(message);

      actions$ = hot('-a', { a: SplitWindowDrawingBroadcastActions.broadcastUnlinkAnnotationFailed() });

      effects.broadcastUnlinkAnnotationFailed$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(mepToastService.error).toHaveBeenCalledWith(message);
        expect(translateSpy).toHaveBeenCalledWith(args);
      });
    });
  });

  describe('broadcastStartDeleteTakeoff$', () => {
    it('should publish broadcastStartDeleteTakeoff action when updateScale action has been dispatched', () => {
      const action = SplitWindowDrawingActions.startDeleteTakeoff({
        estimateLineItemIdList: ['estimateLineItemId'],
        annotationGroupIdList: ['annotationGroupId'],
        estimateId: 'estimateId',
      });

      actions$ = hot('-a', { a: action });

      effects.broadcastStartDeleteTakeoff$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastStartDeleteTakeoff({
            estimateLineItemIdList: ['estimateLineItemId'],
            annotationGroupIdList: ['annotationGroupId'],
            estimateId: 'estimateId',
          })
        );
      });
    });
  });

  describe('broadcastUpdateLineItemsByChangingAnnotationGroups$', () => {
    it('should publish SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemsByChangingAnnotationGroups action when SplitWindowDrawingActions.updateLineItemsByChangingAnnotationGroups action has been dispatched', () => {
      const actionType = ActionType.addToRun;

      const annotationGroup1 = {
        estimateId: 'test-estimate-id-1',
        estimateLineItemId: 'test-line-item-id-1',
        id: 'test-annotation-id-1',
        annotations: [],
        drawingId: 'test-drawing-id-1',
      } as AnnotationGroup;

      const annotationGroup2 = {
        estimateId: 'test-estimate-id-1',
        estimateLineItemId: 'test-line-item-id-2',
        id: 'test-annotation-id-2',
        annotations: [],
        drawingId: 'test-drawing-id-1',
      } as AnnotationGroup;

      const batchToSend = [
        {
          itemIds: null,
          annotationDetails: {
            annotationGroup: annotationGroup1,
            countedCount: 5,
            countedLength: 10,
          },
        },
        {
          itemIds: null,
          annotationDetails: {
            annotationGroup: annotationGroup2,
            countedCount: 8,
            countedLength: 15,
          },
        },
      ];

      const action = SplitWindowDrawingActions.updateLineItemsByChangingAnnotationGroups({
        batchToSend: batchToSend,
        actionType: actionType,
      });

      actions$ = hot('-a', { a: action });

      effects.broadcastUpdateLineItemsByChangingAnnotationGroups$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemsByChangingAnnotationGroups({
            batchToSend: batchToSend,
            actionType: actionType,
          })
        );
      });
    });
  });

  describe('broadcastUpdateTakeoffWithSaga$', () => {
    it('should publish broadcastUpdateTakeoffWithSaga when updateTakeoffWithSaga action is dispatched', () => {
      const updateTakeoffInformation = {
        estimateId: 'estId1',
        annotationGroups: [],
        userId: 'userId1',
        additionalData: {},
      };
      const actionType = ActionType.addToRun;

      const action = SplitWindowDrawingActions.updateTakeoffWithSaga({
        updateTakeoffInformation,
        actionType,
      });

      actions$ = hot('-a', { a: action });

      effects.broadcastUpdateTakeoffWithSaga$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffWithSaga({
            updateTakeoffInformation,
            actionType,
          })
        );
      });
    });
  });

  describe('broadcastDeleteLineItemsByAnnotationsSuccess$', () => {
    it('should show success toast message on SplitWindowDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotationsSuccess action', () => {
      const message = 'Update successful';
      const args = 'takeoffSplitWindowDataAccess.updateLineItemByChangingAnnotationGroup.updateSuccess';
      const translateSpy = jest
        .spyOn(translocoService, 'translate')
        .mockImplementation((args) => {})
        .mockReturnValue(message);

      actions$ = hot('-a', {
        a: SplitWindowDrawingBroadcastActions.broadcastDeleteLineItemsByAnnotationsSuccess(),
      });

      expect(effects.broadcastDeleteLineItemsByAnnotationsSuccess$).toSatisfyOnFlush(() => {
        expect(mepToastService.success).toHaveBeenCalledWith(message);
        expect(translateSpy).toHaveBeenCalledWith(args);
      });
    });
  });

  describe('broadcastUpdateAnnotationGroupsSuccess$', () => {
    it(`should show success toast message on SplitWindowDrawingBroadcastActions.broadcastUpdateAnnotationGroupsSuccess action
      and call  syncSavedAnnotationGroups from AnnotationCommands`, () => {
      const message = 'Update successful';
      const args = 'takeoffSplitWindowDataAccess.updateLineItemByChangingAnnotationGroup.updateSuccess';
      const translateSpy = jest
        .spyOn(translocoService, 'translate')
        .mockImplementation((args) => {})
        .mockReturnValue(message);

      const annotationGroup1 = {
        id: '1234',
        annotations: [],
        drawingId: 'test-drawing-id',
      } as AnnotationGroup;

      const annotationGroup2 = {
        id: '5678',
        annotations: [],
        drawingId: 'test-drawing-id',
      } as AnnotationGroup;

      const annotationGroups = [annotationGroup1, annotationGroup2];

      actions$ = hot('-a', {
        a: SplitWindowDrawingBroadcastActions.broadcastUpdateAnnotationGroupsSuccess({ annotationGroups }),
      });

      const expected = hot('-a', {
        a: AnnotationCommands.syncSavedAnnotationGroups(annotationGroups),
      });

      expect(effects.broadcastUpdateAnnotationGroupsSuccess$).toSatisfyOnFlush(() => {
        expect(mepToastService.success).toHaveBeenCalledWith(message);
        expect(translateSpy).toHaveBeenCalledWith(args);
      });

      expect(effects.broadcastUpdateAnnotationGroupsSuccess$).toBeObservable(expected);
    });
  });

  describe('broadcastUpdateTakeoffSuccess$', () => {
    it(`should show success toast message on SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffSuccess action
      and call updateAnnotationGroupsUpdateTakeoffSagaSuccess from AnnotationCommands`, () => {
      const message = 'Update successful';
      const args = 'takeoffSplitWindowDataAccess.updateLineItemByChangingAnnotationGroup.updateSuccess';
      const translateSpy = jest
        .spyOn(translocoService, 'translate')
        .mockImplementation((args) => {})
        .mockReturnValue(message);

      const annotationGroup = {
        id: 'test-group-id',
        annotations: [],
        drawingId: 'test-drawing-id',
        estimateId: 'test-estimate-id',
        estimateLineItemId: 'test-line-item-id',
        order: 1,
      } as AnnotationGroup;
      const annotationGroups = [annotationGroup];

      const annotationGroupSaveObject: AnnotationGroupSaveObject[] = [];
      annotationGroups.forEach((annotationGroup) => {
        annotationGroupSaveObject.push({
          annotationGroup: annotationGroup,
          crudOperation: CrudOperation.save,
        } as AnnotationGroupSaveObject);
      });

      actions$ = hot('-a', {
        a: SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffSuccess(annotationGroupSaveObject),
      });

      const expected = hot('-a', {
        a: AnnotationCommands.updateAnnotationGroupsUpdateTakeoffSagaSuccess(annotationGroupSaveObject),
      });

      expect(effects.broadcastUpdateTakeoffSuccess$).toSatisfyOnFlush(() => {
        expect(mepToastService.success).toHaveBeenCalledWith(message);
        expect(translateSpy).toHaveBeenCalledWith(args);
      });

      expect(effects.broadcastUpdateTakeoffSuccess$).toBeObservable(expected);
    });
  });

  describe('broadcastUpdateLineItemsByChangingAnnotationGroupsFailure$', () => {
    it('should show failure toast message on SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemsByChangingAnnotationGroupsFailure action', () => {
      const message = 'Failed to update the Audit Trail';
      const args = 'takeoffSplitWindowDataAccess.updateLineItemByChangingAnnotationGroup.updateFailure';
      const translateSpy = jest
        .spyOn(translocoService, 'translate')
        .mockImplementation((args) => {})
        .mockReturnValue(message);

      actions$ = hot('-a', {
        a: SplitWindowDrawingBroadcastActions.broadcastUpdateLineItemsByChangingAnnotationGroupsFailure(),
      });

      effects.broadcastUpdateLineItemsByChangingAnnotationGroupsFailure$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(mepToastService.error).toHaveBeenCalledWith(message);
        expect(translateSpy).toHaveBeenCalledWith(args);
      });
    });
  });

  describe('setTakeoffInProgressQty$', () => {
    it('should publish updates for takeoff count and length action when setTakeoffInProgressQty action has been dispatched', () => {
      actions$ = hot('-a', {
        a: SplitWindowDrawingActions.setTakeoffInProgressQty({
          qty: {
            countedCount: 4,
            countedLength: 20,
          } as Quantities,
        }),
      });

      effects.setTakeoffInProgressQty$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(CoreTakeoffAction.updateTakeoffCount({ quantity: 4 }));
        expect(broadcastService.publish).toHaveBeenCalledWith(CoreTakeoffAction.updateTakeoffLength({ quantity: 20 }));
      });
    });

    it('should publish null for takeoff count and length when setTakeoffInProgressQty action has been dispatched with undefined qty', () => {
      actions$ = hot('-a', { a: SplitWindowDrawingActions.setTakeoffInProgressQty({ qty: undefined }) });

      effects.setTakeoffInProgressQty$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(CoreTakeoffAction.updateTakeoffCount({ quantity: null }));
        expect(broadcastService.publish).toHaveBeenCalledWith(
          CoreTakeoffAction.updateTakeoffLength({ quantity: null })
        );
      });
    });
  });

  describe('broadcastCancelTakeoff$', () => {
    it('should publish broadcastCancelTakeoffFromSplitDrawing action when cancelTakeoff action has been dispatched', () => {
      actions$ = hot('-a', { a: SplitWindowDrawingActions.cancelTakeoff() });

      effects.broadcastCancelTakeoff$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastCancelTakeoffFromSplitDrawing()
        );
      });
    });
  });

  describe('broadcastCancelLinkAnnotation$', () => {
    it('should publish broadcastCancelLinkAnnotation action when cancelLinkAnnotation action has been dispatched', () => {
      const action = SplitWindowDrawingActions.cancelLinkAnnotation();
      actions$ = hot('-a', { a: action });

      effects.broadcastCancelLinkAnnotation$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastCancelLinkAnnotation()
        );
      });
    });
  });

  describe('broadcastToggleTakeoffToolbar$', () => {
    it('should publish broadcastToggleTakeoffToolbar action when toggleTakeoffOnDrawingCompare action has been dispatched', () => {
      const action = SplitWindowDrawingActions.toggleTakeoffOnDrawingCompare({ toggleTakeoff: true });

      actions$ = hot('-a', { a: action });

      effects.broadcastToggleTakeoffToolbar$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastToggleTakeoffOnDrawingCompare({ toggleTakeoff: true })
        );
      });
    });
  });

  describe('broadcastCommitTakeoff$', () => {
    it('should publish broadcastCommitTakeoffFromSplitDrawing action when commitTakeoff action has been dispatched', () => {
      const annotationGroups = [{ id: 'test_id' }] as AnnotationGroup[];
      actions$ = hot('-a', { a: SplitWindowDrawingActions.commitTakeoff({ annotationGroups }) });

      effects.broadcastCommitTakeoff$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastCommitTakeoffFromSplitDrawing(annotationGroups)
        );
      });
    });
  });

  describe('broadcastTakeoffSuccess$', () => {
    it('should show success toast message on SplitWindowDrawingBroadcastActions.broadcastTakeoffSuccess action', () => {
      const message = 'Takeoff successful';
      const args = 'takeoffSplitWindowDataAccess.takeoff.takeoffSuccess';
      const description = 'expected description';
      const translateSpy = jest.spyOn(translocoService, 'translate').mockReturnValue(message);

      actions$ = hot('-a', { a: SplitWindowDrawingBroadcastActions.broadcastTakeoffSuccess({ description }) });

      effects.broadcastTakeoffSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(mepToastService.success).toHaveBeenCalledWith(message);
        expect(translateSpy).toHaveBeenCalledWith(args, Object({ itemDescription: description }));
      });
    });
  });

  describe('broadcastTakeoffThroughSagaSuccess$', () => {
    it('should show success toast message for line item on SplitWindowDrawingBroadcastActions.broadcastTakeoffThroughSagaSuccess action', () => {
      const message = 'Successfully added to Audit Trail';
      const args = 'takeoffSplitWindowDataAccess.takeoff.takeoffSuccess';
      const itemDescription = 'line item description';
      const translateSpy = jest.spyOn(translocoService, 'translate').mockReturnValue(message);

      actions$ = hot('-a', {
        a: SplitWindowDrawingBroadcastActions.broadcastTakeoffThroughSagaSuccess({ itemDescription }),
      });

      effects.broadcastTakeoffThroughSagaSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(mepToastService.success).toHaveBeenCalledWith(message);
        expect(translateSpy).toHaveBeenCalledWith(args, Object({ itemDescription: itemDescription }));
      });
    });
  });

  describe('broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess$', () => {
    it('should show success toast message for item with fittings on SplitWindowDrawingBroadcastActions.broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess action', () => {
      const message = 'Successfully added to Audit Trail';
      const args = 'takeoffSplitWindowDataAccess.takeoff.takeoffWithAutomaticFittingsSuccess';
      const itemDescription = 'line item with fittings description';
      const numberOfFittings = 1;
      const translateSpy = jest.spyOn(translocoService, 'translate').mockReturnValue(message);

      actions$ = hot('-a', {
        a: SplitWindowDrawingBroadcastActions.broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess({
          itemDescription,
          numberOfFittings,
        }),
      });

      effects.broadcastTakeoffThroughSagaWithAutomaticFittingsSuccess$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(mepToastService.success).toHaveBeenCalledWith(message);
        expect(translateSpy).toHaveBeenCalledWith(args, Object({ itemDescription, numberOfFittings }));
      });
    });
  });

  describe('broadcastTakeoffFailure$', () => {
    it('should show success toast message on SplitWindowDrawingBroadcastActions.broadcastTakeoffFailure action', () => {
      const message = 'Takeoff failed';
      const translateSpy = jest.spyOn(translocoService, 'translate').mockReturnValue(message);
      actions$ = hot('-a', { a: SplitWindowDrawingBroadcastActions.broadcastTakeoffFailure() });

      effects.broadcastTakeoffFailure$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(mepToastService.error).toHaveBeenCalledWith(message);
        expect(translateSpy).toHaveBeenCalledWith('takeoffSplitWindowDataAccess.takeoff.takeoffFailure');
      });
    });
  });

  describe('broadcastSaveAnnotationGroupsSuccess$', () => {
    it('should call broadcastService.publish with syncSaveAnnotationGroupsSuccess when saveAnnotationGroupsSuccess is dispatched', () => {
      const annotationGroup1 = {
        id: 'group-id-1',
        drawingId: 'drawing-id-1',
        annotations: [],
      } as AnnotationGroup;

      const annotationGroup2 = {
        id: 'group-id-2',
        drawingId: 'drawing-id-1',
        annotations: [],
      } as AnnotationGroup;

      const payload = [
        {
          annotationGroup: annotationGroup1,
          crudOperation: CrudOperation.save,
        },
        {
          annotationGroup: annotationGroup2,
          crudOperation: CrudOperation.save,
        },
      ] as AnnotationGroupSaveObject[];

      actions$ = hot('-a', { a: AnnotationEvents.saveAnnotationGroupsSuccess(payload) });

      effects.broadcastSaveAnnotationGroupsSuccess$.subscribe();

      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          AnnotationCommands.syncSaveAnnotationGroupsSuccess(payload)
        );
      });
    });
  });
  describe('broadcastIsWindowDrawingLoaded$', () => {
    [true, false].forEach((testCase) => {
      it(`should publish SplitWindowDrawingBroadcastActions.broadcastSetIsWindowDrawingLoaded with ${testCase} when setIsWindowDrawingLoaded is dispached`, () => {
        actions$ = hot('a', {
          a: SplitWindowDrawingActions.setIsWindowDrawingLoaded({ isWindowDrawingLoaded: testCase }),
        });

        effects.broadcastIsWindowDrawingLoaded$.subscribe();
        expect(actions$).toSatisfyOnFlush(() => {
          expect(broadcastService.publish).toHaveBeenCalledWith(
            SplitWindowDrawingBroadcastActions.broadcastSetIsWindowDrawingLoaded({ isWindowDrawingLoaded: testCase })
          );
        });
      });
    });
  });

  describe('isWindowDrawingDisabled$', () => {
    [true, false].forEach((testCase) => {
      it(`should publish SplitWindowDrawingBroadcastActions.broadcastSetIsWindowDrawingDisabled with ${testCase} when isWindowDrawingDisabled is dispached`, () => {
        actions$ = hot('a', {
          a: SplitWindowDrawingActions.setIsWindowDrawingDisabled({ isWindowDrawingDisabled: testCase }),
        });

        effects.isWindowDrawingDisabled$.subscribe();
        expect(actions$).toSatisfyOnFlush(() => {
          expect(broadcastService.publish).toHaveBeenCalledWith(
            SplitWindowDrawingBroadcastActions.broadcastSetIsWindowDrawingDisabled({
              isWindowDrawingDisabled: testCase,
            })
          );
        });
      });
    });
  });

  describe('broadcastIsWindowDrawingLoaded$', () => {
    it('should publish broadcastSetIsWindowDrawingLoaded action when setIsWindowDrawingLoaded action has been dispatched', () => {
      const isWindowDrawingLoaded = true;
      const action = SplitWindowDrawingActions.setIsWindowDrawingLoaded({ isWindowDrawingLoaded });

      actions$ = hot('-a', { a: action });

      effects.broadcastIsWindowDrawingLoaded$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastSetIsWindowDrawingLoaded({ isWindowDrawingLoaded })
        );
      });
    });
  });

  describe('isWindowDrawingDisabled$', () => {
    it('should publish broadcastSetIsWindowDrawingDisabled action when setIsWindowDrawingDisabled action has been dispatched', () => {
      const isWindowDrawingDisabled = true;
      const action = SplitWindowDrawingActions.setIsWindowDrawingDisabled({ isWindowDrawingDisabled });

      actions$ = hot('-a', { a: action });

      effects.isWindowDrawingDisabled$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastSetIsWindowDrawingDisabled({ isWindowDrawingDisabled })
        );
      });
    });
  });

  describe('selectAnnotationByEstimateLineItemId$', () => {
    it('should publish broadcastSelectAnnotationByEstimateLineItemId via broadcastService', () => {
      const selectedLineItemId = 'line_item_id';

      actions$ = hot('a', {
        a: SplitWindowDrawingActions.selectAnnotationByEstimateLineItemId({ selectedLineItemId: selectedLineItemId }),
      });

      effects.selectAnnotationByEstimateLineItemId$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastSelectAnnotationByEstimateLineItemId({ selectedLineItemId })
        );
      });
    });
  });

  describe('updateTakeoffByScaleChange$', () => {
    it('should publish broadcastUpdateTakeoffByScaleChange via broadcastService', () => {
      const scaleInfo = {
        scale: (<any>{ id: 'scaleId' }) as Scale,
        drawingId: 'drawingId',
        scaleMultiplier: 1.4,
      };
      const estimateId = 'estimateId';

      actions$ = hot('a', {
        a: SplitWindowDrawingActions.updateTakeoffByScaleChange({
          estimateId: estimateId,
          scale: scaleInfo.scale,
          drawingId: scaleInfo.drawingId,
          scaleMultiplier: scaleInfo.scaleMultiplier,
        }),
      });

      effects.updateTakeoffByScaleChange$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastUpdateTakeoffByScaleChange({
            estimateId: estimateId,
            scale: scaleInfo.scale,
            drawingId: scaleInfo.drawingId,
            scaleMultiplier: scaleInfo.scaleMultiplier,
          })
        );
      });
    });
  });

  describe('commitGraphicalTakeoff$', () => {
    it('should publish broadcastCommitGraphicalTakeoff action when commitGraphicalTakeoff action has been dispatched', () => {
      const action = SplitWindowDrawingActions.commitGraphicalTakeoff();

      actions$ = hot('-a', { a: action });

      effects.commitGraphicalTakeoff$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          SplitWindowDrawingBroadcastActions.broadcastCommitGraphicalTakeoff()
        );
      });
    });
  });

  describe('selectDrawing$', () => {
    it('should publish a selectDrawing command action when selectDrawing action has been dispatched', () => {
      const drawingId = 'test-drawing-id';
      const action = SplitWindowDrawingActions.selectDrawing({ drawingId });

      actions$ = hot('-a', { a: action });

      effects.selectDrawing$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(DrawingCommands.selectDrawing({ drawingId }));
      });
    });

    it('should publish a loadAnnotationGroupsForDrawing command action when selectDrawing action has been dispatched', () => {
      const drawingId = 'test-drawing-id';
      const action = SplitWindowDrawingActions.selectDrawing({ drawingId });

      actions$ = hot('-a', { a: action });

      effects.selectDrawing$.subscribe();
      expect(actions$).toSatisfyOnFlush(() => {
        expect(broadcastService.publish).toHaveBeenCalledWith(
          AnnotationCommands.loadAnnotationGroupsForDrawing(drawingId)
        );
      });
    });
  });
});
