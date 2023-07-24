import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { EMPTY, of } from 'rxjs';

import { DrawingImage } from '@hcworkspace/shared/estimating/auto-rename/model';

import * as AutoRenameActions from './auto-rename.actions';
import * as AutoRenameSelectors from './auto-rename.selectors';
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

  describe('activeDrawingImage$', () => {
    it('should provide the active drawing from state', () => {
      const store = TestBed.inject(MockStore);
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === AutoRenameSelectors.getActiveDrawingImage) {
          return of({} as DrawingImage);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(AutoRenameDrawingsSelectionFacade);
      const emits = [];
      subject.activeDrawingImage$.subscribe((image) => emits.push(image));

      expect(emits[0]).toEqual({} as DrawingImage);
    });
  });

  describe('selectedDrawingImages$', () => {
    it('should provide the selected drawings from state', () => {
      const store = TestBed.inject(MockStore);
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === AutoRenameSelectors.getSelectedDrawingImages) {
          return of([{} as DrawingImage]);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(AutoRenameDrawingsSelectionFacade);
      const emits = [];
      subject.selectedDrawingImages$.subscribe((image) => emits.push(image));

      expect(emits[0]).toEqual([{} as DrawingImage]);
    });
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

  describe('continueClicked', () => {
    it('should dispatch the drawings selection continue clicked action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameDrawingsSelectionFacade);
      subject.continueClicked();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.drawingsSelectionContinueClicked());
    });
  });

  describe('drawingImagesSelected', () => {
    it('should dispatch the drawing images selected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameDrawingsSelectionFacade);
      subject.drawingImagesSelected([{} as DrawingImage]);

      expect(dispatchSpy).toHaveBeenCalledWith(
        AutoRenameActions.drawingImagesSelected({ selectedDrawingImages: [{} as DrawingImage] })
      );
    });
  });
});
