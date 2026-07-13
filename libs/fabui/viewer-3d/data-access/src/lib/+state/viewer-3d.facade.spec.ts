import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { Fab3DEntityRef, Fab3DSelectionRef } from '../fab-3d-viewer-contract';
import { Viewer3DService } from '../viewer-3d.service';
import { Viewer3DActions } from './viewer-3d.actions';
import { Viewer3DFacade } from './viewer-3d.facade';
import { initialViewer3DState, VIEWER_3D_FEATURE_KEY } from './viewer-3d.reducer';
import {
  selectViewer3DIncompatible,
  selectViewer3DLastError,
  selectViewer3DLoadedModelIds,
  selectViewer3DReady,
  selectViewer3DSelection,
} from './viewer-3d.selectors';

describe('Viewer3DFacade', () => {
  let facade: Viewer3DFacade;
  let store: MockStore;
  let mockViewerService: { getEntities: jest.Mock; getProperties: jest.Mock };

  beforeEach(() => {
    jest.resetAllMocks();

    mockViewerService = { getEntities: jest.fn(), getProperties: jest.fn() };

    TestBed.configureTestingModule({
      providers: [
        Viewer3DFacade,
        provideMockStore({ initialState: { [VIEWER_3D_FEATURE_KEY]: initialViewer3DState } }),
        { provide: Viewer3DService, useValue: mockViewerService },
      ],
    });

    facade = TestBed.inject(Viewer3DFacade);
    store = TestBed.inject(MockStore);
    jest.spyOn(store, 'dispatch');
  });

  it('should be created', () => {
    expect(facade).toBeTruthy();
  });

  describe('observables', () => {
    it('ready$ should emit the viewer ready state from the store', () => {
      // Arrange
      store.overrideSelector(selectViewer3DReady, true);
      store.refreshState();

      // Assert
      let result!: boolean;
      facade.ready$.subscribe((v) => (result = v));
      expect(result).toBe(true);
    });

    it('selection$ should emit the current selection from the store', () => {
      // Arrange
      const refs: Fab3DSelectionRef[] = [{ modelId: 'm1', entities: [{ entityId: 1, guid: 'g1' }] }];
      store.overrideSelector(selectViewer3DSelection, refs);
      store.refreshState();

      // Assert
      let result!: Fab3DSelectionRef[];
      facade.selection$.subscribe((v) => (result = v));
      expect(result).toEqual(refs);
    });

    it('loadedModelIds$ should emit the loaded model ids from the store', () => {
      // Arrange
      store.overrideSelector(selectViewer3DLoadedModelIds, ['m1', 'm2']);
      store.refreshState();

      // Assert
      let result!: string[];
      facade.loadedModelIds$.subscribe((v) => (result = v));
      expect(result).toEqual(['m1', 'm2']);
    });

    it('lastError$ should emit the last error from the store', () => {
      // Arrange
      const error = { modelId: 'm1', error: 'failed' };
      store.overrideSelector(selectViewer3DLastError, error);
      store.refreshState();

      // Assert
      let result!: typeof error | null;
      facade.lastError$.subscribe((v) => (result = v));
      expect(result).toEqual(error);
    });

    it('incompatible$ should emit the version mismatch from the store', () => {
      // Arrange
      const mismatch = { hostVersion: '2.0.0', remoteVersion: '1.1.0' };
      store.overrideSelector(selectViewer3DIncompatible, mismatch);
      store.refreshState();

      // Assert
      let result!: typeof mismatch | null;
      facade.incompatible$.subscribe((v) => (result = v));
      expect(result).toEqual(mismatch);
    });
  });

  describe('dispatch methods', () => {
    it('setSelection should dispatch the setSelection action', () => {
      // Arrange
      const refs: Fab3DEntityRef[] = [{ modelId: 'm1', guids: ['g1'] }];

      // Act
      facade.setSelection(refs);

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(Viewer3DActions.setSelection({ refs }));
    });

    it('addToSelection should dispatch the addToSelection action', () => {
      // Arrange
      const refs: Fab3DEntityRef[] = [{ modelId: 'm1', guids: ['g1'] }];

      // Act
      facade.addToSelection(refs);

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(Viewer3DActions.addToSelection({ refs }));
    });

    it('clearSelection should dispatch the clearSelection action', () => {
      // Act
      facade.clearSelection();

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(Viewer3DActions.clearSelection());
    });

    it('colorize should dispatch the colorize action', () => {
      // Arrange
      const refs: Fab3DEntityRef[] = [{ modelId: 'm1', guids: ['g1'] }];
      const material = { color: '#FF0000' };

      // Act
      facade.colorize(refs, material);

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(Viewer3DActions.colorize({ refs, material }));
    });

    it('resetColors should dispatch the resetColors action', () => {
      // Arrange
      const refs: Fab3DEntityRef[] = [{ modelId: 'm1', guids: ['g1'] }];

      // Act
      facade.resetColors(refs);

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(Viewer3DActions.resetColors({ refs }));
    });

    it('resetAllColors should dispatch the resetAllColors action', () => {
      // Act
      facade.resetAllColors();

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(Viewer3DActions.resetAllColors());
    });

    it('setVisibility should dispatch the setVisibility action', () => {
      // Arrange
      const refs: Fab3DEntityRef[] = [{ modelId: 'm1', guids: ['g1'] }];

      // Act
      facade.setVisibility(refs, false);

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(Viewer3DActions.setVisibility({ refs, visible: false }));
    });

    it('setModelOpacity should dispatch the setModelOpacity action', () => {
      // Act
      facade.setModelOpacity('m1', 0.5);

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(Viewer3DActions.setModelOpacity({ modelId: 'm1', opacity: 0.5 }));
    });

    it('setModelConfig should dispatch the setModelConfig action', () => {
      // Act
      facade.setModelConfig('m1', { opacity: 0.4, selectable: false });

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(
        Viewer3DActions.setModelConfig({ modelId: 'm1', config: { opacity: 0.4, selectable: false } }),
      );
    });

    it('setDisplayOptions should dispatch the setDisplayOptions action', () => {
      // Act
      facade.setDisplayOptions({ theme: 'dark', backgroundColor: '#111' });

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(
        Viewer3DActions.setDisplayOptions({ options: { theme: 'dark', backgroundColor: '#111' } }),
      );
    });

    it('loadModel should dispatch the loadModel action', () => {
      // Act
      facade.loadModel('m1');

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(Viewer3DActions.loadModel({ modelId: 'm1' }));
    });

    it('loadModel should dispatch fitToView opts when provided', () => {
      // Act
      facade.loadModel('m1', { fitToView: true });

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(
        Viewer3DActions.loadModel({ modelId: 'm1', opts: { fitToView: true } }),
      );
    });

    it('unloadModel should dispatch the unloadModel action', () => {
      // Act
      facade.unloadModel('m1');

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(Viewer3DActions.unloadModel({ modelId: 'm1' }));
    });

    it('fitToView with a string target should dispatch the fitToView action', () => {
      // Act
      facade.fitToView('m1');

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(Viewer3DActions.fitToView({ target: 'm1' }));
    });

    it('fitToView should dispatch tightness opts when provided', () => {
      // Act
      facade.fitToView('m1', { tightness: 2 });

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(
        Viewer3DActions.fitToView({ target: 'm1', opts: { tightness: 2 } }),
      );
    });

    it('fitToView with no argument should dispatch fitToView with undefined target', () => {
      // Act
      facade.fitToView();

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(Viewer3DActions.fitToView({ target: undefined }));
    });

    it('fitToSelection should dispatch the fitToSelection action', () => {
      // Act
      facade.fitToSelection();

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(Viewer3DActions.fitToSelection());
    });
  });

  describe('queries', () => {
    it('getEntities delegates to the service (not the store) and returns its result', async () => {
      // Arrange
      const entities = [{ entityId: 1, guid: 'g1' }];
      mockViewerService.getEntities.mockResolvedValue(entities);

      // Act
      const result = await facade.getEntities('m1', { includeProperties: true });

      // Assert
      expect(mockViewerService.getEntities).toHaveBeenCalledWith('m1', { includeProperties: true });
      expect(result).toEqual(entities);
      expect(store.dispatch).not.toHaveBeenCalled();
    });

    it('getProperties delegates to the service (not the store) and returns its result', async () => {
      // Arrange
      const props = { category: 'Pipe' };
      mockViewerService.getProperties.mockResolvedValue(props);

      // Act
      const result = await facade.getProperties('m1', 'g1');

      // Assert
      expect(mockViewerService.getProperties).toHaveBeenCalledWith('m1', 'g1');
      expect(result).toEqual(props);
      expect(store.dispatch).not.toHaveBeenCalled();
    });
  });
});
