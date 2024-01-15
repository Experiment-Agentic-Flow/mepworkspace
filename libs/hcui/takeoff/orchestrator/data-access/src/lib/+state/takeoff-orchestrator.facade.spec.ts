import { TestBed } from '@angular/core/testing';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { ISignalRHub } from 'ngrx-signalr-core';
import { EMPTY, of } from 'rxjs';
import { AnnotationGroupType, TakeoffOrchestratorConfig } from './../config/takeoff-orchestrator.config';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import { TakeoffOrchestratorFacade, ngrxSignalr } from './takeoff-orchestrator.facade';
import * as TakeoffOrchestratorSelectors from './takeoff-orchestrator.selectors';

describe('Service: TakeoffOrchestrator', () => {
  const configStub = {
    takeoffSagaHubConfig: { hubName: '', url: '' },
  } as TakeoffOrchestratorConfig;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TakeoffOrchestratorFacade,
        provideMockStore(),
        { provide: TakeoffOrchestratorConfig, useFactory: () => configStub },
      ],
    });
  });

  it('createTakeoffHubConnection() should dispatch a createSignalRHub() action', () => {
    const takeoffOrchestratorConfig: TakeoffOrchestratorConfig = TestBed.inject(TakeoffOrchestratorConfig);
    takeoffOrchestratorConfig.takeoffSagaHubConfig = {
      url: 'test_url',
      hubName: 'createTakeoffTest',
    };
    spyOn(ngrxSignalr, 'createSignalRHub').and.callThrough();
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(TakeoffOrchestratorFacade);

    const estimateId = '112';
    const userId = 'userId112';
    subject.createTakeoffHubConnection(estimateId, userId);

    const expectedHubConnection = {
      hubName: takeoffOrchestratorConfig.takeoffSagaHubConfig.hubName,
      url: `${takeoffOrchestratorConfig.takeoffSagaHubConfig.url}?estimateId=${estimateId}&userId=${userId}`,
      automaticReconnect: true,
    };
    expect(storeMock.dispatch).toHaveBeenCalledWith(ngrxSignalr.createSignalRHub(expectedHubConnection));
  });

  it('disconnectTakeoffHub() should dispatch a stopSignalRHub() action and call off for events', () => {
    const takeoffOrchestratorConfig: TakeoffOrchestratorConfig = TestBed.inject(TakeoffOrchestratorConfig);
    takeoffOrchestratorConfig.takeoffSagaHubConfig = {
      url: 'test_url',
      hubName: 'createTakeoffTest',
    };
    spyOn(ngrxSignalr, 'stopSignalRHub').and.callThrough();

    const hub: ISignalRHub = <any>{
      off: jasmine.createSpy('hub').and.callThrough(),
    };
    spyOn(ngrxSignalr, 'findHub').and.callFake(() => {
      return hub;
    });

    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(TakeoffOrchestratorFacade);

    const estimateId = '112';
    const userId = 'userId112';
    subject.disconnectTakeoffHub(estimateId, userId);

    const expectedHubConnection = {
      hubName: takeoffOrchestratorConfig.takeoffSagaHubConfig.hubName,
      url: `${takeoffOrchestratorConfig.takeoffSagaHubConfig.url}?estimateId=${estimateId}&userId=${userId}`,
    };
    expect(storeMock.dispatch).toHaveBeenCalledWith(ngrxSignalr.stopSignalRHub(expectedHubConnection));
  });

  it('createLineItemsAnnotations() should dispatch an createLineItemsAnnotations() action with the line items and annotation group', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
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
    storeMock.dispatch = jasmine.createSpy('dispatch');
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
    spyOn(storeMock, 'select').and.callFake((selector) => {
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
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(TakeoffOrchestratorFacade);
    const item = {
      estimateLineItemId: 'estimateLineItemId1',
      annotationGroupId: 'annotationGroupId1',
      estimateId: 'estId1',
    };

    subject.startDeleteTakeoff(item);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      TakeoffOrchestratorActions.startDeleteTakeoff({ deleteItem: item })
    );
  });

  it('linkLineItemAnnotation() should dispatch an linkLineItemAnnotation() action with the line item, estimate and annotationGroup ids', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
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
    spyOn(storeMock, 'select').and.callFake((selector) => {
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

  it('linkErrorInformation$ should return an error message if the link failed', () => {
    const storeMock = TestBed.inject(Store);
    const linkErrorInformation = {
      errorMessage: 'error message',
    };

    spyOn(storeMock, 'select').and.callFake((selector) => {
      if (selector === TakeoffOrchestratorSelectors.getLinkErrorInformation) {
        return of({ linkErrorInformation: linkErrorInformation });
      }
      return EMPTY;
    });

    const subject = TestBed.inject(TakeoffOrchestratorFacade);

    const emits = [];
    subject.linkErrorInformation$.subscribe((result) => emits.push(result));
    expect(emits[0]).toEqual({ linkErrorInformation: linkErrorInformation });
  });

  it('deleteErrorInformation$ should return an error message if the delete failed', () => {
    const storeMock = TestBed.inject(Store);
    const deleteErrorInformation = {
      errorMessage: 'error message',
    };

    spyOn(storeMock, 'select').and.callFake((selector) => {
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

  it('showLinkLineItemSnackbar() should dispatch an showLinkLineItemSnackbar() action with the selected line item id, item description and takeoff tool', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(TakeoffOrchestratorFacade);
    const selectedLineItemId = 'estimateLineItemId1';
    const itemDescription = 'itemDescription';

    subject.showLinkLineItemSnackbar(selectedLineItemId, itemDescription, AnnotationGroupType.manualCountTakeoff);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      TakeoffOrchestratorActions.showLinkLineItemSnackbar({
        selectedLineItemId,
        itemDescription,
        lineItemType: AnnotationGroupType.manualCountTakeoff,
      })
    );
  });

  it('updateScale() should dispatch an updateScale() action with the drawing id and scale multiplier ratio', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(TakeoffOrchestratorFacade);
    const drawingId = 'id';
    const scaleMultiplierRatio = 1;

    subject.updateScale(drawingId, scaleMultiplierRatio);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      TakeoffOrchestratorActions.updateScale({ drawingId, scaleMultiplierRatio })
    );
  });

  it('updateScaleInformation$ should return the update scale success value from state', () => {
    const storeMock = TestBed.inject(Store);

    spyOn(storeMock, 'select').and.callFake((selector) => {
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

  it('deleteLineItem should dispatch an deleteLineItem action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(TakeoffOrchestratorFacade);

    subject.deleteLineItem('testEstimateLineItemId', 'testEstimateLineItemDescription');

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      TakeoffOrchestratorActions.deleteLineItem({
        estimateLineItemId: 'testEstimateLineItemId',
        estimateLineItemDescription: 'testEstimateLineItemDescription',
      })
    );
  });
});
