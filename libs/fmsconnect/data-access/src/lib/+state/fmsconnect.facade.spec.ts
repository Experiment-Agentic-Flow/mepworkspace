import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as FmsconnectActions from './fmsconnect.actions';
import { FmsconnectFacade } from './fmsconnect.facade';
import { FmsconnectState } from './fmsconnect.reducer';
import { fmsconnectQuery } from './fmsconnect.selectors';
import { ExplorerConfig } from '@hcworkspace/fmsconnect/model';

describe('ProjectsFacade', () => {
  const initialState: FmsconnectState = {
    explorerConfig: undefined,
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

  describe('setExplorerConfig', () => {
    it('setExplorerConfig should dispatch a setExplorerConfig action', () => {
      const storeMock = TestBed.inject(Store);
      storeMock.dispatch = jest.fn();
      const subject = TestBed.inject(FmsconnectFacade);
      const explorerConfig: ExplorerConfig = { projectId: 'Test Prj' };
      subject.setExplorerConfig(explorerConfig);

      expect(storeMock.dispatch).toHaveBeenCalledWith(FmsconnectActions.setExplorerConfig({ explorerConfig }));
    });
  });

  describe('selectExplorerConfig$', () => {
    it('should emit the explorerConfig from the store', (done) => {
      const explorerConfig: ExplorerConfig = { projectId: 'Proj-1', folderId: 'Folder-1' };
      store.overrideSelector(fmsconnectQuery.getExplorerConfig, explorerConfig);
      store.refreshState();

      const subject = TestBed.inject(FmsconnectFacade);
      subject.selectExplorerConfig$.subscribe((value) => {
        expect(value).toEqual(explorerConfig);
        done();
      });
    });

    it('should emit undefined when explorerConfig is not set', (done) => {
      store.overrideSelector(fmsconnectQuery.getExplorerConfig, undefined);
      store.refreshState();

      const subject = TestBed.inject(FmsconnectFacade);
      subject.selectExplorerConfig$.subscribe((value) => {
        expect(value).toBeUndefined();
        done();
      });
    });
  });
});
