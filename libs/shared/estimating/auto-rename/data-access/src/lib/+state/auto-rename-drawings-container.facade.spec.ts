import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject, of } from 'rxjs';

import * as AutoRenameSelectors from './auto-rename.selectors';
import { AutoRenameDrawingsContainerFacade } from './auto-rename-drawings-container.facade';

describe('AutoRenameDrawingsContainerFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AutoRenameDrawingsContainerFacade, provideMockStore({})],
    });
  });

  describe('isDrawingsSelectionPopupOpen$', () => {
    it('should provide the drawings selection popup open from state', () => {
      const store = TestBed.inject(MockStore);
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === AutoRenameSelectors.getIsDrawingsSelectionPopupOpen) {
          return of(true);
        }

        return of(false);
      });

      const subject = TestBed.inject(AutoRenameDrawingsContainerFacade);
      let isDrawingsSelectionPopupOpen;
      subject.isDrawingsSelectionPopupOpen$.subscribe((isOpen) => (isDrawingsSelectionPopupOpen = isOpen));

      expect(isDrawingsSelectionPopupOpen).toBeTruthy();
    });
  });
});
