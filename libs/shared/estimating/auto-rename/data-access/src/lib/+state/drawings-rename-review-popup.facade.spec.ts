import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';

import { DrawingImage } from '@hcworkspace/shared/estimating/auto-rename/model';

import * as AutoRenameActions from './auto-rename.actions';
import * as AutoRenameSelectors from './auto-rename.selectors';
import { DrawingsRenameReviewPopupFacade } from './drawings-rename-review-popup.facade';

describe('DrawingsRenameReviewPopupFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DrawingsRenameReviewPopupFacade, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('isOpen$', () => {
    it('should provide the popup open from state', () => {
      const store = TestBed.inject(MockStore);
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === AutoRenameSelectors.getIsDrawingsRenameReviewPopupOpen) {
          return of(true);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(DrawingsRenameReviewPopupFacade);
      const emits = [];
      subject.isOpen$.subscribe((image) => emits.push(image));

      expect(emits[0]).toBeTruthy();
    });
  });

  describe('renameDrawings$', () => {
    it('should provide the drawings for rename review', () => {
      const store = TestBed.inject(MockStore);
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === AutoRenameSelectors.getRenameDrawings) {
          return of([
            {
              extractedDrawingName: 'extracted-drawing-name-1',
              id: 'id-1',
              originalDrawingName: 'original-drawing-name-1',
            },
            {
              extractedDrawingName: 'extracted-drawing-name-2',
              id: 'id-2',
              originalDrawingName: 'original-drawing-name-2',
            },
          ]);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(DrawingsRenameReviewPopupFacade);
      const emits = [];
      subject.renameDrawings$.subscribe((response) => emits.push(response));

      expect(emits[0]).toEqual([
        {
          extractedDrawingName: 'extracted-drawing-name-1',
          id: 'id-1',
          originalDrawingName: 'original-drawing-name-1',
        },
        {
          extractedDrawingName: 'extracted-drawing-name-2',
          id: 'id-2',
          originalDrawingName: 'original-drawing-name-2',
        },
      ]);
    });
  });

  describe('cancelled', () => {
    it('should dispatch the drawings rename review cancelled action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(DrawingsRenameReviewPopupFacade);
      subject.cancelled();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.drawingsRenameReviewCancelled());
    });
  });

  describe('renameDrawingsSelected', () => {
    it('should dispatch the rename drawings selected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(DrawingsRenameReviewPopupFacade);
      subject.renameDrawingsSelected([
        {
          extractedDrawingName: 'extracted-drawing-name-1',
          id: 'id-1',
          originalDrawingName: 'original-drawing-name-1',
        },
      ]);

      expect(dispatchSpy).toHaveBeenCalledWith(
        AutoRenameActions.renameDrawingsSelected({
          selectedRenameDrawings: [
            {
              extractedDrawingName: 'extracted-drawing-name-1',
              id: 'id-1',
              originalDrawingName: 'original-drawing-name-1',
            },
          ],
        })
      );
    });
  });
});
