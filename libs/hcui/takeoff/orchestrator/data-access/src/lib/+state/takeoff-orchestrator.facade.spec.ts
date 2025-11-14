import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Actions } from '@ngrx/effects';
import { ScannedActionsSubject, Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of, Subject } from 'rxjs';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import { TakeoffOrchestratorFacade } from './takeoff-orchestrator.facade';
import * as TakeoffOrchestratorSelectors from './takeoff-orchestrator.selectors';

describe('Service: TakeoffOrchestrator', () => {
  let actionsSubject: Subject<any>;

  beforeEach(() => {
    actionsSubject = new Subject<any>();
    TestBed.configureTestingModule({
      providers: [
        TakeoffOrchestratorFacade,
        provideMockStore(),
        { provide: Actions, useFactory: () => new Actions(actionsSubject) },
        { provide: ScannedActionsSubject, useValue: new ScannedActionsSubject() },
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
      measurementId: 'measurementId1',
      count: 3,
      estimateId: 'estId1',
      estimateLineItemId: 'estimateLineItemId1',
      length: 0,
      itemDescription: 'itemDescription',
      annotationSourceName: 'receptacle',
      drawingId: 'drawing-1',
    };

    subject.linkLineItemAnnotation(item);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      TakeoffOrchestratorActions.linkLineItemAnnotation({ linkItem: item })
    );
  });

  it('linkSuccessResult$ should return true if the link is successfully', () => {
    const linkSuccessResult = { success: true, estimateLineItemId: '', measurementId: null, itemDescription: '' };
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

  it('unlinkErrorInformation$ should emit when unlinkAnnotationFailed action is dispatched', () => {
    const facade = TestBed.inject(TakeoffOrchestratorFacade);
    const errorPayload = {
      unlinkErrorInformation: {
        errorMessage: 'Failed to unlink annotation',
      },
    };

    const emits: any[] = [];
    facade.unlinkErrorInformation$.subscribe((result) => emits.push(result));

    actionsSubject.next(TakeoffOrchestratorActions.unlinkAnnotationFailed(errorPayload));

    expect(emits).toHaveLength(1);
    expect(emits[0].unlinkErrorInformation).toEqual(errorPayload.unlinkErrorInformation);
  });

  it('linkErrorInformation$ should emit when linkLineItemAnnotationFailed action is dispatched', () => {
    const facade = TestBed.inject(TakeoffOrchestratorFacade);
    const errorPayload = {
      linkErrorInformation: {
        errorMessage: 'Failed to link line item',
      },
    };

    const emits: any[] = [];
    facade.linkErrorInformation$.subscribe((result) => emits.push(result));

    actionsSubject.next(TakeoffOrchestratorActions.linkLineItemAnnotationFailed(errorPayload));

    expect(emits).toHaveLength(1);
    expect(emits[0].linkErrorInformation).toEqual(errorPayload.linkErrorInformation);
  });

  describe('isChangeScaleInProgress', () => {
    let facade: TakeoffOrchestratorFacade;

    beforeEach(() => {
      jest.useFakeTimers();
      facade = TestBed.inject(TakeoffOrchestratorFacade);
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should emit true when updateTakeoffByScaleChange action is dispatched', () => {
      expect(facade.isChangeScaleInProgress()).toBe(false);

      actionsSubject.next(
        TakeoffOrchestratorActions.updateTakeoffByScaleChange({
          updateByScaleChange: {
            estimateId: 'test-estimate',
            newScale: { id: 'scale-id' } as any,
            drawingId: 'drawing-123',
            scaleMultiplierRatio: 1.5,
          },
        })
      );

      jest.advanceTimersByTime(200);

      expect(facade.isChangeScaleInProgress()).toBe(true);
    });

    it('should emit false when updateTakeoffByScaleChangeSuccess action is dispatched', () => {
      actionsSubject.next(
        TakeoffOrchestratorActions.updateTakeoffByScaleChange({
          updateByScaleChange: {
            estimateId: 'test-estimate',
            newScale: { id: 'scale-id' } as any,
            drawingId: 'drawing-123',
            scaleMultiplierRatio: 1.5,
          },
        })
      );

      jest.advanceTimersByTime(200);

      expect(facade.isChangeScaleInProgress()).toBe(true);

      actionsSubject.next(
        TakeoffOrchestratorActions.updateTakeoffByScaleChangeSuccess({
          updateInformation: {
            drawingId: 'drawing-123',
            newScale: { id: 'scale-id' } as any,
          },
        })
      );

      expect(facade.isChangeScaleInProgress()).toBe(false);
    });

    it('should emit false when updateTakeoffByScaleChangeFailed action is dispatched', () => {
      actionsSubject.next(
        TakeoffOrchestratorActions.updateTakeoffByScaleChange({
          updateByScaleChange: {
            estimateId: 'test-estimate',
            newScale: { id: 'scale-id' } as any,
            drawingId: 'drawing-123',
            scaleMultiplierRatio: 1.5,
          },
        })
      );

      jest.advanceTimersByTime(200);

      expect(facade.isChangeScaleInProgress()).toBe(true);

      actionsSubject.next(
        TakeoffOrchestratorActions.updateTakeoffByScaleChangeFailed({
          errorMessage: 'Scale change failed',
          drawingId: 'drawing-123',
        })
      );

      expect(facade.isChangeScaleInProgress()).toBe(false);
    });
  });

  describe('takeoffAnnotationGroups and setTakeoffAnnotationGroups', () => {
    it('setTakeoffAnnotationGroups() should dispatch setTakeoffAnnotationGroups action with annotation groups', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn();
      const subject = TestBed.inject(TakeoffOrchestratorFacade);
      const annotationGroups: AnnotationGroup[] = [
        {
          id: 'group-1',
        } as AnnotationGroup,
        {
          id: 'group-2',
        } as AnnotationGroup,
      ];

      subject.setTakeoffAnnotationGroups(annotationGroups);

      expect(storeMock.dispatch).toHaveBeenCalledWith(
        TakeoffOrchestratorActions.setTakeoffAnnotationGroups({ annotationGroups })
      );
    });

    it('takeoffAnnotationGroups should return annotation groups signal from store', () => {
      const storeMock = TestBed.inject(Store);
      const mockAnnotationGroups: AnnotationGroup[] = [
        {
          id: 'group-1',
        } as AnnotationGroup,
      ];

      jest.spyOn(storeMock, 'selectSignal').mockImplementation((selector: any) => {
        if (selector === TakeoffOrchestratorSelectors.getTakeoffAnnotationGroups) {
          return signal(mockAnnotationGroups);
        }
        return signal([]);
      });

      const subject = TestBed.inject(TakeoffOrchestratorFacade);

      expect(subject.takeoffAnnotationGroups()).toEqual(mockAnnotationGroups);
    });

    it('takeoffAnnotationGroups should return empty array when no annotation groups exist', () => {
      const storeMock = TestBed.inject(Store);

      jest.spyOn(storeMock, 'selectSignal').mockImplementation((selector: any) => {
        if (selector === TakeoffOrchestratorSelectors.getTakeoffAnnotationGroups) {
          return signal([]);
        }
        return signal([]);
      });

      const subject = TestBed.inject(TakeoffOrchestratorFacade);

      expect(subject.takeoffAnnotationGroups()).toEqual([]);
    });
  });
});
