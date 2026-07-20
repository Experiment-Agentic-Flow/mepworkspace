import { TestBed } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import * as LayoutMenuActions from './layout-menu.actions';
import { LayoutMenuFacade } from './layout-menu.facade';

describe('LayoutMenuFacade', () => {
  let facade: LayoutMenuFacade;
  let store: { dispatch: jest.Mock };

  beforeEach(() => {
    store = { dispatch: jest.fn() };

    TestBed.configureTestingModule({
      providers: [LayoutMenuFacade, { provide: Store, useValue: store }],
    });

    facade = TestBed.inject(LayoutMenuFacade);
  });

  it('should default sidebar visibility to false', () => {
    expect(facade.isSideBarVisible()).toBe(false);
  });

  it('should set sidebar visibility to true and dispatch action', () => {
    facade.setLayoutMenuVisibility(true);

    expect(facade.isSideBarVisible()).toBe(true);
    expect(store.dispatch).toHaveBeenCalledWith(
      LayoutMenuActions.fabDesignSetLayoutMenuVisibility({ isVisible: true })
    );
  });

  it('should set sidebar visibility to false and dispatch action', () => {
    facade.setLayoutMenuVisibility(false);

    expect(facade.isSideBarVisible()).toBe(false);
    expect(store.dispatch).toHaveBeenCalledWith(
      LayoutMenuActions.fabDesignSetLayoutMenuVisibility({ isVisible: false })
    );
  });

  it('should update visibility on repeated toggles and dispatch each change', () => {
    facade.setLayoutMenuVisibility(true);
    facade.setLayoutMenuVisibility(false);

    expect(facade.isSideBarVisible()).toBe(false);
    expect(store.dispatch.mock.calls[0][0]).toEqual(
      LayoutMenuActions.fabDesignSetLayoutMenuVisibility({ isVisible: true })
    );
    expect(store.dispatch.mock.calls[1][0]).toEqual(
      LayoutMenuActions.fabDesignSetLayoutMenuVisibility({ isVisible: false })
    );
    expect(store.dispatch).toHaveBeenCalledTimes(2);
  });
});
