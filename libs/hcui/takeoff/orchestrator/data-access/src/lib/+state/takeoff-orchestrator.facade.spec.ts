import { TakeoffOrchestratorConfig } from './../config/takeoff-orchestrator.config';
import { TakeoffOrchestratorFacade, ngrxSignalr } from './takeoff-orchestrator.facade';
import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import * as TakeoffOrchestratorActions from './takeoff-orchestrator.actions';
import { ISignalRHub } from 'ngrx-signalr-core';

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
      off: jasmine.createSpy('hub.off').and.callThrough(),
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
    expect(hub.off).toHaveBeenCalledTimes(2);
    expect(hub.off).toHaveBeenCalledWith('CreateLineItemsAnnotationCompleted');
    expect(hub.off).toHaveBeenCalledWith('CreateLineItemsAnnotationError');
  });

  it('saveTakeoff() should dispatch an saveTakeoff() action with the line items and annotation group', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(TakeoffOrchestratorFacade);
    const lineItems = [{ id: '123' } as EstimateLineItem];
    const annotation = {
      drawingId: 'drawingId',
      estimateId: 'estimateId',
      annotations: [],
    } as AnnotationGroup;

    subject.saveTakeoff(lineItems, annotation);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      TakeoffOrchestratorActions.saveTakeoff({ lineItems: lineItems, annotationGroup: annotation })
    );
  });

  it('unlinkAnnotation() should dispatch an unlinkAnnotation() action with the line item and annotation ids', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(TakeoffOrchestratorFacade);
    const estimateLineItemId = 'estimateLineItemId';
    const annotationId = 'annotationId';

    subject.unlinkAnnotation(estimateLineItemId, annotationId);

    expect(storeMock.dispatch).toHaveBeenCalledWith(
      TakeoffOrchestratorActions.unlinkAnnotation({
        estimateLineItemId: estimateLineItemId,
        annotationId: annotationId,
      })
    );
  });
});
