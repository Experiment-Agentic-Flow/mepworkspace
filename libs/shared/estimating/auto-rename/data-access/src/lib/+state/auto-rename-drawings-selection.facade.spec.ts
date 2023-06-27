import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';

import * as AutoRenameActions from './auto-rename.actions';
import { AutoRenameDrawingsSelectionFacade } from './auto-rename-drawings-selection.facade';

describe('AutoRenameDrawingsSelectionFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AutoRenameDrawingsSelectionFacade, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('cancelClicked', () => {
    it('should dispatch the drawings selection cancel clicked action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameDrawingsSelectionFacade);
      subject.cancelClicked();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.drawingsSelectionCancelClicked());
    });
  });
});
