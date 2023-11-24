import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';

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
      store.overrideSelector(AutoRenameSelectors.getActiveDrawingImage, {} as DrawingImage);

      const subject = TestBed.inject(AutoRenameDrawingsSelectionFacade);
      const emits = [];
      subject.activeDrawingImage$.subscribe((image) => emits.push(image));

      expect(emits[0]).toEqual({} as DrawingImage);
    });
  });

  describe('selectedDrawingImages$', () => {
    it('should provide the selected drawings from state', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getSelectedDrawingImages, [{} as DrawingImage]);

      const subject = TestBed.inject(AutoRenameDrawingsSelectionFacade);
      const emits = [];
      subject.selectedDrawingImages$.subscribe((image) => emits.push(image));

      expect(emits[0]).toEqual([{} as DrawingImage]);
    });
  });

  describe('progressIndicator$', () => {
    it('should provide the progress Indicator from state', () => {
      const store = TestBed.inject(MockStore);
      store.overrideSelector(AutoRenameSelectors.getProgressIndicator, 50);

      const subject = TestBed.inject(AutoRenameDrawingsSelectionFacade);
      const emits = [];
      subject.progressIndicator$.subscribe((progress) => emits.push(progress));

      expect(emits[0]).toEqual(50);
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
      storeMock.overrideSelector(AutoRenameSelectors.getSelectedDrawingImages, [{} as DrawingImage]);
      storeMock.overrideSelector(AutoRenameSelectors.getProgressIndicator, 50);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameDrawingsSelectionFacade);
      subject.continueClicked();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.drawingsSelectionContinueClicked());
    });

    it('should dispatch drawingsSelectionContinueFinished action when progressIndicator is 100', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(AutoRenameSelectors.getSelectedDrawingImages, [{} as DrawingImage]);
      storeMock.overrideSelector(AutoRenameSelectors.getProgressIndicator, 100);
      const dispatchSpy = spyOn(storeMock, 'dispatch');

      const subject = TestBed.inject(AutoRenameDrawingsSelectionFacade);
      subject.continueClicked();

      expect(dispatchSpy).toHaveBeenCalledWith(AutoRenameActions.drawingsSelectionContinueFinished());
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
