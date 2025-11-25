import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import * as customItemTakeoffPanelActions from './custom-items-takeoff-panel.actions';
import { CustomItemsTakeoffPanelFacade } from './custom-items-takeoff-panel.facade';

describe('CustomItemsTakeoffPanelFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [CustomItemsTakeoffPanelFacade, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should dispatch takeoffCommitted action', () => {
    const storeMock = TestBed.inject(MockStore);
    const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(CustomItemsTakeoffPanelFacade);

    subject.takeoffCommitted();

    expect(dispatchSpy).toHaveBeenCalledWith(customItemTakeoffPanelActions.takeoffCommitted());
  });
});
