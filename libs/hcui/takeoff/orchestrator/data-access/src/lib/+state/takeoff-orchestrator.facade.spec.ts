import { TakeoffOrchestratorFacade } from './takeoff-orchestrator.facade';
import { TestBed } from '@angular/core/testing';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import * as TakeoffOrchestratorSelectors from './takeoff-orchestrator.selectors';
import { Scale } from 'libs/shared/estimating/drawing-scales/model/src/lib/models/scales.model';

describe('Service: TakeoffOrchestrator', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [TakeoffOrchestratorFacade, provideMockStore()],
    });
  });

  it('createLineItemsAnnotations() should dispatch an createLineItemsAnnotations() action with the line items and annotation group', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn();
    const subject = TestBed.inject(TakeoffOrchestratorFacade);
    const lineItems = [{ id: '123' } as EstimateLineItem];
    const annotation = {
      drawingId: 'drawingId',
      estimateId: 'estimateId',
      annotations: [],
    } as AnnotationGroup;

    subject.createLineItemsAnnotations(lineItems, annotation);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      TakeoffOrchestratorActions.createLineItemsAnnotations({ lineItems: lineItems, annotationGroup: annotation })
    );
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

  it('updateScale() should dispatch an updateScale() action with the drawing id and scale multiplier ratio', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn();
    const subject = TestBed.inject(TakeoffOrchestratorFacade);
    const drawingId = 'drawingId1';
    const scaleMultiplierRatio = 1.5;

    subject.updateScale(drawingId, scaleMultiplierRatio);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      TakeoffOrchestratorActions.updateScale({ drawingId: drawingId, scaleMultiplierRatio: scaleMultiplierRatio })
    );
  });

  it('updateTakeoffByScaleChange() should dispatch an updateTakeoffByScaleChange() action with the estimate id, new scale, drawing id and scale multiplier ratio', () => {  
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jest.fn();
    const subject = TestBed.inject(TakeoffOrchestratorFacade);
    const estimateId = 'estimateId1';
    const newScale = { id: 'scaleId1' } as Scale;
    const drawingId = 'drawingId1';
    const scaleMultiplierRatio = 2;

    subject.updateTakeoffByScaleChange({
      estimateId,
      newScale,
      drawingId,
      scaleMultiplierRatio,
    });

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      TakeoffOrchestratorActions.updateTakeoffByScaleChange({
        updateByScaleChange: { estimateId, newScale, drawingId, scaleMultiplierRatio },
      })
    );
  });
});
