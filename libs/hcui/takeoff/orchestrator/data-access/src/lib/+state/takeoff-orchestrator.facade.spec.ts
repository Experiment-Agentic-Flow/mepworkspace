import { TakeoffOrchestratorFacade } from './takeoff-orchestrator.facade';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { Actions } from '@ngrx/effects';
import { ActionsSubject, ScannedActionsSubject } from '@ngrx/store';
import { EMPTY, of } from 'rxjs';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import * as TakeoffOrchestratorSelectors from './takeoff-orchestrator.selectors';
import { ofType } from '@ngrx/effects';

const MockTakeoffOrchestratorEvents = {
  updateTakeoffByScaleChangeSuccess: '[TakeoffOrchestrator] Update Takeoff By Scale Change Success',
  updateTakeoffByScaleChangeFailed: '[TakeoffOrchestrator] Update Takeoff By Scale Change Failed'
};

describe('Service: TakeoffOrchestrator', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TakeoffOrchestratorFacade,
        provideMockStore(),
        { provide: Actions, useValue: new ActionsSubject() },
        { provide: ScannedActionsSubject, useValue: new ScannedActionsSubject() }
      ],
    });
  });

  it('unlinkAnnotation() should dispatch an unlinkAnnotation() action with the line item id, estimate id and annotation group id', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn();
    const subject = TestBed.inject(TakeoffOrchestratorFacade);
    const item = {
      estimateLineItemId: 'estimateLineItemId1',
      estimateId: 'estId1',
      annotationGroupId: 'annotationGroupId',
    };

    subject.unlinkLineItemAnnotation(item);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      TakeoffOrchestratorActions.unlinkLineItemAnnotation({ unlinkItem: item })
    );
  });

  it('isUnlinkedSuccessfully$ should return true if the unlink is successfully', () => {
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'select').mockImplementation((selector: any) => {
      if (selector === TakeoffOrchestratorSelectors.getUnlinkSuccessResult) {
        return of(true);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(TakeoffOrchestratorFacade);

    const emits = [];
    subject.isUnlinkedSuccessfully$.subscribe((result) => emits.push(result));

    expect(emits[0]).toBeTruthy();
  });

  it('startDeleteTakeoff() should dispatch a startDeleteTakeoff() action with the line item id, estimate id and annotationGroup id', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn();
    const subject = TestBed.inject(TakeoffOrchestratorFacade);
    const item = {
      estimateLineItemIdList: ['estimateLineItemId1'],
      annotationGroupIdList: ['annotationGroupId1'],
      estimateId: 'estId1',
    };

    subject.startDeleteTakeoff(item);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      TakeoffOrchestratorActions.startDeleteTakeoff({ deleteItems: item })
    );
  });

  it('linkLineItemAnnotation() should dispatch an linkLineItemAnnotation() action with the line item, estimate and annotationGroup ids', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn();
    const subject = TestBed.inject(TakeoffOrchestratorFacade);
    const item = {
      annotationGroupId: 'annotationGroupId1',
      count: 3,
      estimateId: 'estId1',
      estimateLineItemId: 'estimateLineItemId1',
      length: 0,
      itemDescription: 'itemDescription',
      annotationSourceName: 'recepticle',
    };

    subject.linkLineItemAnnotation(item);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      TakeoffOrchestratorActions.linkLineItemAnnotation({ linkItem: item })
    );
  });

  it('linkSuccessResult$ should return true if the link is successfully', () => {
    const linkSuccessResult = { success: true, estimateLineItemId: '', annotationGroupId: null, itemDescription: '' };
    const storeMock = TestBed.inject(Store);
    jest.spyOn(storeMock, 'select').mockImplementation((selector: any) => {
      if (selector === TakeoffOrchestratorSelectors.getLinkSuccessResult) {
        return of(linkSuccessResult);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(TakeoffOrchestratorFacade);

    const emits = [];
    subject.linkSuccessResult$.subscribe((result) => emits.push(result));

    expect(emits[0]).toBeTruthy();
  });

  it('deleteTakeoffInformation$ should return delete takeoff information', () => {
    const storeMock = TestBed.inject(Store);
    const deleteTakeoffInformation = {
      success: true,
      annotationGroupId: 'annotationGroupId',
      annotationGroupIdList: ['annotationGroupId1'],
    };

    jest.spyOn(storeMock, 'select').mockImplementation((selector: any) => {
      if (selector === TakeoffOrchestratorSelectors.getDeleteTakeoffInformation) {
        return of({ deleteTakeoffInformation: deleteTakeoffInformation });
      }
      return EMPTY;
    });

    const subject = TestBed.inject(TakeoffOrchestratorFacade);

    const emits = [];
    subject.deleteTakeoffInformation$.subscribe((result) => emits.push(result));
    expect(emits[0]).toEqual({ deleteTakeoffInformation: deleteTakeoffInformation });
  });

  it('deleteErrorInformation$ should return an error message if the delete failed', () => {
    const storeMock = TestBed.inject(Store);
    const deleteErrorInformation = {
      errorMessage: 'error message',
    };

    jest.spyOn(storeMock, 'select').mockImplementation((selector: any) => {
      if (selector === TakeoffOrchestratorSelectors.getDeleteErrorInformation) {
        return of({ deleteErrorInformation: deleteErrorInformation });
      }
      return EMPTY;
    });

    const subject = TestBed.inject(TakeoffOrchestratorFacade);

    const emits = [];
    subject.deleteErrorInformation$.subscribe((result) => emits.push(result));
    expect(emits[0]).toEqual({ deleteErrorInformation: deleteErrorInformation });
  });

  it('updateScaleInformation$ should return the update scale success value from state', () => {
    const storeMock = TestBed.inject(Store);

    jest.spyOn(storeMock, 'select').mockImplementation((selector: any) => {
      if (selector === TakeoffOrchestratorSelectors.getUpdateScaleInformation) {
        return of(true);
      }
      return EMPTY;
    });

    const subject = TestBed.inject(TakeoffOrchestratorFacade);

    const emits = [];
    subject.updateScaleInformation$.subscribe((result) => emits.push(result));
    expect(emits[0]).toEqual(true);
  });

  describe('isChangeScaleInProgress$', () => {
    let facade: TakeoffOrchestratorFacade;
    let actionsSubject: any;

    beforeEach(() => {
      const { ActionsSubject } = require('@ngrx/store');
      actionsSubject = new ActionsSubject();

      TestBed.configureTestingModule({
        providers: [
          TakeoffOrchestratorFacade,
          provideMockStore(),
          { provide: Actions, useValue: actionsSubject },
          { provide: ScannedActionsSubject, useValue: new ScannedActionsSubject() }
        ],
      });

      facade = TestBed.inject(TakeoffOrchestratorFacade);
    });

    it('should emit true when updateTakeoffByScaleChange action is dispatched', (done) => {
      jest.useFakeTimers();

      const emittedValues: boolean[] = [];
      const subscription = facade.isChangeScaleInProgress$.subscribe(value => {
        emittedValues.push(value);
        if (value === true) {
          expect(emittedValues).toEqual([true]);
          subscription.unsubscribe();
          done();
        }
      });

      actionsSubject.next(
        TakeoffOrchestratorActions.updateTakeoffByScaleChange({
          updateByScaleChange: {
            estimateId: 'test-estimate',
            newScale: { id: 'scale-id' } as any,
            drawingId: 'drawing-123',
            scaleMultiplierRatio: 1.5
          }
        })
      );

      jest.advanceTimersByTime(200);
      jest.useRealTimers();
    });

    it('should emit false when updateTakeoffByScaleChangeSuccess action is dispatched', (done) => {
      const isInProgress = jest.fn();
      const subscription = facade.isChangeScaleInProgress$.subscribe(isInProgress);

      actionsSubject.next(
        TakeoffOrchestratorActions.updateTakeoffByScaleChangeSuccess({
          updateInformation: {
            drawingId: 'drawing-123',
            newScale: { id: 'scale-id' } as any
          }
        })
      );

      setTimeout(() => {
        expect(isInProgress).toHaveBeenCalledWith(false);
        subscription.unsubscribe();
        done();
      }, 0);
    });

    it('should emit false when updateTakeoffByScaleChangeFailed action is dispatched', (done) => {
      const subscription = facade.isChangeScaleInProgress$.subscribe(value => {
        if (value === false) {
          expect(value).toBe(false);
          subscription.unsubscribe();
          done();
        }
      });

      actionsSubject.next(
        TakeoffOrchestratorActions.updateTakeoffByScaleChangeFailed({
          errorMessage: 'Scale change failed',
          drawingId: 'drawing-123'
        })
      );
    });

    it('should emit updateTakeoffByScaleChangeSuccess event when updateTakeoffByScaleChangeSuccess action is dispatched', (done) => {
      const actionsSubject = TestBed.inject(ActionsSubject);
      const eventAction = {
        drawingId: 'drawing-123',
        newScale: { id: 'scale-id' } as any
      };

      const effectOutput = {
        type: MockTakeoffOrchestratorEvents.updateTakeoffByScaleChangeSuccess,
        drawingId: eventAction.drawingId,
        newScale: eventAction.newScale
      };

      const subscription = actionsSubject.pipe(
        ofType(MockTakeoffOrchestratorEvents.updateTakeoffByScaleChangeSuccess)
      ).subscribe((action) => {
        expect(action.drawingId).toBe(eventAction.drawingId);
        expect(action.newScale).toEqual(eventAction.newScale);
        subscription.unsubscribe();
        done();
      });

      actionsSubject.next(effectOutput);
    });

    it('should emit updateTakeoffByScaleChangeFailed event when updateTakeoffByScaleChangeFailed action is dispatched', (done) => {
      const actionsSubject = TestBed.inject(ActionsSubject);
      const eventAction = {
        drawingId: 'drawing-123'
      };

      const effectOutput = {
        type: MockTakeoffOrchestratorEvents.updateTakeoffByScaleChangeFailed,
        drawingId: eventAction.drawingId
      };

      const subscription = actionsSubject.pipe(
        ofType(MockTakeoffOrchestratorEvents.updateTakeoffByScaleChangeFailed)
      ).subscribe((action) => {
        expect(action.drawingId).toBe(eventAction.drawingId);
        subscription.unsubscribe();
        done();
      });

      actionsSubject.next(effectOutput);
    });
  });

});
