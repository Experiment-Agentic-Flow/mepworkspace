import { TestBed } from '@angular/core/testing';
import { ModelsOrchestratorFacade } from './models-orchestrator.facade';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Subject } from 'rxjs';
import * as ModelsOrchestratorActions from './models-orchestrator.actions';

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

  describe('createHubConnection', () => {
    it('should dispatch a createHubConnection action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsOrchestratorFacade);
      subject.createHubConnection();
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsOrchestratorActions.createHubConnection());
    });
  });

  describe('disconnectHubConnection', () => {
    it('should dispatch a disconnectHubConnection action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(ModelsOrchestratorFacade);
      subject.disconnectHubConnection();
      const action = dispatchSpy.mock.calls[0][0];
      expect(action).toEqual(ModelsOrchestratorActions.disconnectHubConnection());
    });
  });
});
