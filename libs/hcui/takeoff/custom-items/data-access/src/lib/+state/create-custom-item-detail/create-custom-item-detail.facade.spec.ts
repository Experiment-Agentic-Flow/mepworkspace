import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { CreateCustomItemDetailFacade } from './create-custom-item-detail.facade';
import * as createCustomItemDetailActions from './create-custom-item-detail.actions';

describe('CreateCustomItemDetailFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [CreateCustomItemDetailFacade, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should dispatch the updateSizeDimensions action', () => {
    const storeMock = TestBed.inject(MockStore);
    const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
    const subject = TestBed.inject(CreateCustomItemDetailFacade);
    const sizeDimensions: string[] = ["12'", '2', 'dim'];
    subject.updateSizeDimensions(sizeDimensions);

    expect(dispatchSpy).toHaveBeenCalledWith(createCustomItemDetailActions.updateSizeDimensions({ sizeDimensions }));
  });
});
