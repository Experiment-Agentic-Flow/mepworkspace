import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';

import * as AutoRenameActions from './auto-rename.actions';
import * as AutoRenameSelectors from './auto-rename.selectors';
import { DrawingsRenameReviewPopupFacade } from './drawings-rename-review-popup.facade';

describe('DrawingsRenameReviewPopupFacade', () => {
  let actions$: ReplaySubject<any>;
  beforeEach(() => {
    jest.clearAllMocks();

    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [DrawingsRenameReviewPopupFacade, provideMockStore({}), provideMockActions(() => actions$)],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('renameDrawingsFailure$', () => {
    it('should subscribe to rename drawings failure', () => {
      const subject = TestBed.inject(DrawingsRenameReviewPopupFacade);
      let emit;
      subject.renameDrawingsFailure$.subscribe(() => (emit = true));

      actions$.next(AutoRenameActions.renameDrawingsFailure());

      expect(emit).toBeTruthy();
    });
  });

  describe('renameDrawingsSuccess$', () => {
    it('should subscribe to rename drawings success', () => {
      const subject = TestBed.inject(DrawingsRenameReviewPopupFacade);
      let emit;
      subject.renameDrawingsSuccess$.subscribe(() => (emit = true));

      actions$.next(AutoRenameActions.renameDrawingsSuccess());

      expect(emit).toBeTruthy();
    });
  });

  describe('isOpen$', () => {
    it('should provide the popup open from state', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getIsDrawingsRenameReviewPopupOpen, true);

      const subject = TestBed.inject(DrawingsRenameReviewPopupFacade);
      const emits = [];
      subject.isOpen$.subscribe((image) => emits.push(image));

      expect(emits[0]).toBeTruthy();
    });
  });

  describe('renameDrawings$', () => {
    it('should provide the drawings for rename review', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getRenameDrawings, [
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
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(DrawingsRenameReviewPopupFacade);
      subject.cancelled();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.drawingsRenameReviewCancelled());
    });
  });

  describe('continueClicked', () => {
    it('should dispatch the drawings rename review continue clicked action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(DrawingsRenameReviewPopupFacade);
      subject.continueClicked();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.drawingsRenameReviewContinueClicked());
    });
  });

  describe('renameDrawingsSelected', () => {
    it('should dispatch the rename drawings selected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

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

  describe('drawingNameAndNumberOverwritten', () => {
    it('should dispatch the drawing name and number overwritten action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(DrawingsRenameReviewPopupFacade);
      subject.drawingNameAndNumberOverwritten(
        {
          extractedDrawingName: 'extracted-drawing-name-1',
          id: 'id-1',
          originalDrawingName: 'original-drawing-name-1',
          extractedNumberText: 'sheet-number-1',
        },
        'new-drawing-name',
        'sheet-number-1'
      );

      expect(dispatchSpy).toHaveBeenCalledWith(
        AutoRenameActions.drawingNameAndNumberOverwritten({
          drawing: {
            extractedDrawingName: 'extracted-drawing-name-1',
            id: 'id-1',
            originalDrawingName: 'original-drawing-name-1',
            extractedNumberText: 'sheet-number-1',
          },
          newDrawingName: 'new-drawing-name',
          newNumberText: 'sheet-number-1',
        })
      );
    });
  });
});
