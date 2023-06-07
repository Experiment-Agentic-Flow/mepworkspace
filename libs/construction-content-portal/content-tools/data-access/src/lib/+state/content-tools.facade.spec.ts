
import { TestBed } from '@angular/core/testing';
import { ContentToolsFacade } from './content-tools.facade';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ContentToolsState } from './content-tools.reducer';
import * as ContentToolsActions from './content-tools.actions';

interface TestSchema {
  contentTools: ContentToolsState;
}
describe('ContentToolsFacade', () => {

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ContentToolsFacade, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('assign edit component details', () => {
    const cases = [{
      flag: true,
      productName: "abcedf"
    },
    {
      flag: false,
      productName: "abcedf"
    }
  ];
    cases.forEach((data) => {
      it('should dispatch an action to component details', () => {
        const storeMock = TestBed.inject(Store);
        storeMock.dispatch = jasmine.createSpy('dispatch');

        const subject = TestBed.inject(ContentToolsFacade);
        subject.rowClicked(data);

        expect(storeMock.dispatch).toHaveBeenCalledWith(
          ContentToolsActions.handleRowClickEditComponent({
            editComponentDetails: data,
          })
        );
      });
    });

  });

});
