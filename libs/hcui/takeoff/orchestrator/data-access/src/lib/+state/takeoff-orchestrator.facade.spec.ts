import { TakeoffOrchestratorFacade } from './takeoff-orchestrator.facade';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import * as TakeoffOrchestratorSelectors from './takeoff-orchestrator.selectors';

describe('Service: TakeoffOrchestrator', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TakeoffOrchestratorFacade, provideMockStore()],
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
      actionsSubject = {
        next: jest.fn(),
        pipe: jest.fn().mockReturnThis(),
      };

      TestBed.configureTestingModule({
        providers: [
          TakeoffOrchestratorFacade,
          provideMockStore(),
          { provide: Actions, useValue: actionsSubject }
        ],
      });

      facade = TestBed.inject(TakeoffOrchestratorFacade);
    });

    it('should emit true when updateTakeoffByScaleChange action is dispatched', () => {
      const isInProgress = jest.fn();
      jest.useFakeTimers();

      actionsSubject.pipe = jest.fn((operator) => {
        const action = TakeoffOrchestratorActions.updateTakeoffByScaleChange({
          updateByScaleChange: {
            estimateId: 'test-estimate',
            newScale: { id: 'scale-id' } as any,
            drawingId: 'drawing-123',
            scaleMultiplierRatio: 1.5
          }
        });
        return {
          subscribe: (fn) => {
            fn(true);
            return { unsubscribe: jest.fn() };
          }
        };
      });

      facade.isChangeScaleInProgress$.subscribe(isInProgress);
      jest.advanceTimersByTime(200);

      expect(isInProgress).toHaveBeenCalledWith(true);
      jest.useRealTimers();
    });

    it('should emit false when updateTakeoffByScaleChangeSuccess action is dispatched', () => {
      const isInProgress = jest.fn();

      actionsSubject.pipe = jest.fn((operator) => {
        const action = TakeoffOrchestratorActions.updateTakeoffByScaleChangeSuccess({
          updateInformation: {
            drawingId: 'drawing-123',
            newScale: { id: 'scale-id' } as any
          }
        });
        return {
          subscribe: (fn) => {
            fn(false);
            return { unsubscribe: jest.fn() };
          }
        };
      });

      facade.isChangeScaleInProgress$.subscribe(isInProgress);

      expect(isInProgress).toHaveBeenCalledWith(false);
    });

    it('should emit false when updateTakeoffByScaleChangeFailed action is dispatched', () => {
      const isInProgress = jest.fn();

      actionsSubject.pipe = jest.fn((operator) => {
        const action = TakeoffOrchestratorActions.updateTakeoffByScaleChangeFailed({
          errorMessage: 'Scale change failed',
          drawingId: 'drawing-123'
        });
        return {
          subscribe: (fn) => {
            fn(false);
            return { unsubscribe: jest.fn() };
          }
        };
      });

      facade.isChangeScaleInProgress$.subscribe(isInProgress);

      expect(isInProgress).toHaveBeenCalledWith(false);
    });
  });

});
