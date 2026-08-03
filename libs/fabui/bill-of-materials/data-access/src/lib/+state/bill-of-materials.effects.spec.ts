import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { ReplaySubject, Subscription } from 'rxjs';
import { BillOfMaterialsService } from '../bill-of-materials.service';
import { BillOfMaterialsActions } from './bill-of-materials.actions';
import { BillOfMaterialsEffects } from './bill-of-materials.effects';

describe('BillOfMaterialsEffects', () => {
  let actions$: ReplaySubject<unknown>;
  let effects: BillOfMaterialsEffects;
  let viewerService: BillOfMaterialsService;
  let sub: Subscription;

  beforeEach(() => {
    jest.resetAllMocks();
    actions$ = new ReplaySubject<unknown>(1);

    viewerService = MockService(BillOfMaterialsService, {
      setSelection: jest.fn(),
      addToSelection: jest.fn(),
      clearSelection: jest.fn(),
      colorize: jest.fn(),
      resetColors: jest.fn(),
      resetAllColors: jest.fn(),
      setVisibility: jest.fn(),
      setModelOpacity: jest.fn(),
      setModelConfig: jest.fn(),
      setDisplayOptions: jest.fn(),
      loadModel: jest.fn(),
      unloadModel: jest.fn(),
      fitToView: jest.fn(),
      fitToSelection: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        BillOfMaterialsEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: BillOfMaterialsService, useValue: viewerService },
      ],
    });

    effects = TestBed.inject(BillOfMaterialsEffects);
    // Subscribe to activate the tap side-effects
    sub = effects.commands$.subscribe();
  });

  afterEach(() => {
    sub?.unsubscribe();
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('commands$', () => {
    it('should call setSelection when setSelection action is dispatched', () => {
      // Arrange
      const refs = [{ modelId: 'm1', guids: ['g1'] }];

      // Act
      actions$.next(BillOfMaterialsActions.setSelection({ refs }));

      // Assert
      expect(viewerService.setSelection).toHaveBeenCalledWith(refs);
    });

    it('should call addToSelection when addToSelection action is dispatched', () => {
      // Arrange
      const refs = [{ modelId: 'm1', guids: ['g1'] }];

      // Act
      actions$.next(BillOfMaterialsActions.addToSelection({ refs }));

      // Assert
      expect(viewerService.addToSelection).toHaveBeenCalledWith(refs);
    });

    it('should call clearSelection when clearSelection action is dispatched', () => {
      // Act
      actions$.next(BillOfMaterialsActions.clearSelection());

      // Assert
      expect(viewerService.clearSelection).toHaveBeenCalled();
    });

    it('should call colorize when colorize action is dispatched', () => {
      // Arrange
      const refs = [{ modelId: 'm1', guids: ['g1'] }];
      const material = { color: '#FF0000', opacity: 0.5 };

      // Act
      actions$.next(BillOfMaterialsActions.colorize({ refs, material }));

      // Assert
      expect(viewerService.colorize).toHaveBeenCalledWith(refs, material);
    });

    it('should call resetColors when resetColors action is dispatched', () => {
      // Arrange
      const refs = [{ modelId: 'm1', guids: ['g1'] }];

      // Act
      actions$.next(BillOfMaterialsActions.resetColors({ refs }));

      // Assert
      expect(viewerService.resetColors).toHaveBeenCalledWith(refs);
    });

    it('should call resetAllColors when resetAllColors action is dispatched', () => {
      // Act
      actions$.next(BillOfMaterialsActions.resetAllColors());

      // Assert
      expect(viewerService.resetAllColors).toHaveBeenCalled();
    });

    it('should call setVisibility when setVisibility action is dispatched', () => {
      // Arrange
      const refs = [{ modelId: 'm1', guids: ['g1'] }];

      // Act
      actions$.next(BillOfMaterialsActions.setVisibility({ refs, visible: false }));

      // Assert
      expect(viewerService.setVisibility).toHaveBeenCalledWith(refs, false);
    });

    it('should call setModelOpacity when setModelOpacity action is dispatched', () => {
      // Act
      actions$.next(BillOfMaterialsActions.setModelOpacity({ modelId: 'm1', opacity: 0.5 }));

      // Assert
      expect(viewerService.setModelOpacity).toHaveBeenCalledWith('m1', 0.5);
    });

    it('should call setModelConfig when setModelConfig action is dispatched', () => {
      // Act
      actions$.next(BillOfMaterialsActions.setModelConfig({ modelId: 'm1', config: { selectable: false } }));

      // Assert
      expect(viewerService.setModelConfig).toHaveBeenCalledWith('m1', { selectable: false });
    });

    it('should call setDisplayOptions when setDisplayOptions action is dispatched', () => {
      // Act
      actions$.next(BillOfMaterialsActions.setDisplayOptions({ options: { theme: 'dark' } }));

      // Assert
      expect(viewerService.setDisplayOptions).toHaveBeenCalledWith({ theme: 'dark' });
    });

    it('should call loadModel when loadModel action is dispatched', () => {
      // Act
      actions$.next(BillOfMaterialsActions.loadModel({ modelId: 'm1' }));

      // Assert
      expect(viewerService.loadModel).toHaveBeenCalledWith('m1', undefined);
    });

    it('should forward loadModel opts to the service', () => {
      // Act
      actions$.next(BillOfMaterialsActions.loadModel({ modelId: 'm1', opts: { fitToView: true } }));

      // Assert
      expect(viewerService.loadModel).toHaveBeenCalledWith('m1', { fitToView: true });
    });

    it('should call unloadModel when unloadModel action is dispatched', () => {
      // Act
      actions$.next(BillOfMaterialsActions.unloadModel({ modelId: 'm1' }));

      // Assert
      expect(viewerService.unloadModel).toHaveBeenCalledWith('m1');
    });

    it('should call fitToView with the target when fitToView action is dispatched', () => {
      // Act
      actions$.next(BillOfMaterialsActions.fitToView({ target: 'm1' }));

      // Assert
      expect(viewerService.fitToView).toHaveBeenCalledWith('m1', undefined);
    });

    it('should forward fitToView tightness opts to the service', () => {
      // Act
      actions$.next(BillOfMaterialsActions.fitToView({ target: 'm1', opts: { tightness: 2 } }));

      // Assert
      expect(viewerService.fitToView).toHaveBeenCalledWith('m1', { tightness: 2 });
    });

    it('should call fitToSelection when fitToSelection action is dispatched', () => {
      // Act
      actions$.next(BillOfMaterialsActions.fitToSelection());

      // Assert
      expect(viewerService.fitToSelection).toHaveBeenCalled();
    });

    it('should not call any viewer method for notification-only actions', () => {
      // Act
      actions$.next(BillOfMaterialsActions.viewerReady({ apiVersion: '1.0' }));

      // Assert
      expect(viewerService.setSelection).not.toHaveBeenCalled();
      expect(viewerService.loadModel).not.toHaveBeenCalled();
    });
  });
});
