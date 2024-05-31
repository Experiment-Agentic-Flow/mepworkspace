import { NgModule } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule, Store } from '@ngrx/store';

import * as ImportItemsActions from './import-items.actions';
import * as ImportItemsSelectors from './import-items.selectors';
import { ImportItemsEffects } from './import-items.effects';
import { ImportItemsFacade } from './import-items.facade';
import { IMPORT_ITEMS_FEATURE_KEY, importItemsReducer } from './import-items.reducer';
import { MockStore, provideMockStore } from '@ngrx/store/testing';

describe('ImportItemsFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ImportItemsFacade, provideMockStore({})],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('selectedFile$', () => {
    it('should provide selected file from state', () => {
      const store = TestBed.inject(MockStore);
      const selectedFile = { id: 'id-1', file: new File([''], 'filename'), progressValue: 0 };
      store.overrideSelector(ImportItemsSelectors.getSelectedFile, selectedFile);

      const subject = TestBed.inject(ImportItemsFacade);
      const emits = [];
      subject.selectedFile$.subscribe((response) => emits.push(response));

      expect(emits[0]).toEqual(selectedFile);
    });
  });

  describe('fileSelected', () => {
    it('should dispatch the file selected action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const id = 'id-1';
      const file = new File([''], 'filename');
      const subject = TestBed.inject(ImportItemsFacade);
      subject.fileSelected(id, file);

      expect(dispatchSpy).toHaveBeenCalledWith(ImportItemsActions.fileSelected({ id, file }));
    });
  });

  describe('fileUploadCancelled', () => {
    it('should dispatch the file upload cancelled action', () => {
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');

      const file = { id: 'id-1', file: new File([''], 'filename'), progressValue: 0 };
      const subject = TestBed.inject(ImportItemsFacade);
      subject.fileUploadCancelled(file);

      expect(dispatchSpy).toHaveBeenCalledWith(ImportItemsActions.fileUploadCancelled({ file }));
    });
  });
});
