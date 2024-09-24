import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { CreateCustomItemPanelFacade } from './create-custom-item-panel.facade';
import * as createCustomItemPanelActions from './create-custom-item-panel.actions';

describe('CreateCustomItemPanelFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [CreateCustomItemPanelFacade, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should dispatch takeoffCommitted action', () => {
    const storeMock = TestBed.inject(MockStore);
    const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(CreateCustomItemPanelFacade);
    subject.takeoffCommitted();

    expect(dispatchSpy).toHaveBeenCalledWith(createCustomItemPanelActions.takeoffCommitted());
  });
});
