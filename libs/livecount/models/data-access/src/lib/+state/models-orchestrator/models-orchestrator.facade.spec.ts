import { TestBed } from '@angular/core/testing';
import { ModelsOrchestratorFacade } from './models-orchestrator.facade';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Subject } from 'rxjs';
import * as ModelsOrchestratorActions from './models-orchestrator.actions';
import * as ModelsOrchestratorSelector from './models-orchestrator.selectors';
import { HubConnectionState } from '@microsoft/signalr';

describe('ModelsOrchestratorFacade', () => {
  let actions$ = new Subject<any>();

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [ModelsOrchestratorFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('isHubConnected$', () => {
    it('should fetch the models load status from state', () => {
      const expectedHubConnectionstatus = true;
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(ModelsOrchestratorSelector.ModelsOrchestratorQuery.getHubConnectionStatus, expectedHubConnectionstatus);
      const subject = TestBed.inject(ModelsOrchestratorFacade);
      let hubConnectionStatus;
      subject.isHubConnected$.subscribe((status) => (hubConnectionStatus = status));

      expect(hubConnectionStatus).toEqual(expectedHubConnectionstatus);
    });
  });

   describe('isModelConversionInProgress$', () => {
    it('should fetch the models load status from state', () => {
      const expectedState = true;
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(ModelsOrchestratorSelector.ModelsOrchestratorQuery.isModelConversionInProgress, expectedState);
      const subject = TestBed.inject(ModelsOrchestratorFacade);
      let isModelConversionInProgress;
      subject.isModelConversionInProgress$.subscribe((status) => (isModelConversionInProgress = status));

      expect(isModelConversionInProgress).toEqual(expectedState);
    });
  });

  describe('disconnectHub', () => {
    it('should dispatch a disconnectHubConnection action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsOrchestratorFacade);
      subject.disconnectHub();
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsOrchestratorActions.disconnectHubConnection());
    });
  });

  describe('resetHubConnection', () => {
    it('should dispatch a resetHubConnection action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsOrchestratorFacade);
      subject.resetHubConnection();
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsOrchestratorActions.resetHubConnection());
    });
  });
});
