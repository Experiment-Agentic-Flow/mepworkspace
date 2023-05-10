import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as FmsconnectActions from './fmsconnect.actions';
import { FmsconnectFacade } from './fmsconnect.facade';
import { FmsconnectState } from './fmsconnect.reducer';
import { ExplorerConfig, TokenConfig } from '@hcworkspace/fmsconnect/model';

describe('ProjectsFacade', () => {
  const initialState: FmsconnectState = {
    tokenConfig: undefined,
    explorerConfig: undefined
  };

  let store: MockStore<FmsconnectState>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [FmsconnectFacade, provideMockStore({ initialState })],
    });

    store = TestBed.inject(Store) as MockStore<FmsconnectState>;
  });

  it('should be created', () => {
    const subject = TestBed.inject(FmsconnectFacade);
    expect(subject).toBeTruthy();
  });

  it('setTokenConfig should dispatch a setTokenConfig action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(FmsconnectFacade);
    const tokenConfig: TokenConfig = { accessToken: 'Test token'};
    subject.setTokenConfig(tokenConfig);

    expect(storeMock.dispatch).toHaveBeenCalledWith(FmsconnectActions.setTokenConfig({tokenConfig:tokenConfig}));
  });

  it('setExplorerConfig should dispatch a setExplorerConfig action', () => {
    const storeMock = TestBed.inject(Store);
    storeMock.dispatch = jasmine.createSpy('dispatch');
    const subject = TestBed.inject(FmsconnectFacade);
    const explorerConfig: ExplorerConfig = { projectId: 'Test Prj'};
    subject.setExplorerConfig(explorerConfig);

    expect(storeMock.dispatch).toHaveBeenCalledWith(FmsconnectActions.setExplorerConfig({explorerConfig:explorerConfig}));
  });
});
