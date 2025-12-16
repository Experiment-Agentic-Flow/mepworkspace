import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { SidebarFacade } from './sidebar.facade';
import { SidebarPartialState } from './sidebar.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import * as SidebarActions from './sidebar.actions';

describe('SidebarFacade', () => {
  let actions$: ReplaySubject<number>;
  let store: MockStore<SidebarPartialState>;
  let sidebarFacade: SidebarFacade;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    TestBed.configureTestingModule({
      providers: [SidebarFacade, provideMockStore(), provideMockActions(() => actions$)],
    });

    store = TestBed.inject(Store) as MockStore<SidebarPartialState>;
    sidebarFacade = TestBed.inject(SidebarFacade);
    jest.spyOn(store, 'dispatch');
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    expect(sidebarFacade).toBeTruthy();
  });

  it('should dispatch toggleSidebar action', () => {
    sidebarFacade.toggleSidebar(true);
    expect(store.dispatch).toHaveBeenCalledWith(SidebarActions.toggleSidebar({ toggleSidebar: true }));
  });

  it('should dispatch an action to refresh toggleSidebar from state', () => {
    sidebarFacade.resetToggleSidebar();
    expect(store.dispatch).toHaveBeenCalledWith(SidebarActions.resetToggleSidebar());
  });

  it('should dispatch openThread action', () => {
    sidebarFacade.openThread('abc123');
    expect(store.dispatch).toHaveBeenCalledWith(SidebarActions.openThread({ id: 'abc123' }));
  });

  it('should dispatch resetThread action', () => {
    sidebarFacade.resetThread();
    expect(store.dispatch).toHaveBeenCalledWith(SidebarActions.resetThread());
  });

  it('should dispatch loadThreads action', () => {
    sidebarFacade.loadThreads();
    expect(store.dispatch).toHaveBeenCalledWith(SidebarActions.loadThreads());
  });

  it('should dispatch deleteThread action', () => {
    sidebarFacade.deleteThread('abc123');
    expect(store.dispatch).toHaveBeenCalledWith(SidebarActions.deleteThread({ id: 'abc123' }));
  });
});
