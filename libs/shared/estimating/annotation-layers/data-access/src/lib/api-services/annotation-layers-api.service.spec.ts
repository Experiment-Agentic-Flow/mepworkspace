import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { LayersFacade } from '../+state/layers.facade';
import { AnnotationLayersApiService } from './annotation-layers-api.service';

describe('AnnotationLayersApiService', () => {
  let layersFacade: LayersFacade;

  beforeEach(() => {
    layersFacade = MockService(LayersFacade, {
      layers$: of([]),
      activeLayerId: signal(undefined),
      toggleManageLayerSlider: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [AnnotationLayersApiService, { provide: LayersFacade, useValue: layersFacade }],
    });
  });

  describe('layers$', () => {
    it('should provide layers from facade', () => {
      const subject = TestBed.inject(AnnotationLayersApiService);
      expect(subject.layers$).toBe(layersFacade.layers$);
    });
  });

  describe('activeLayerId', () => {
    it('should provide active layer id from facade', () => {
      const subject = TestBed.inject(AnnotationLayersApiService);
      expect(subject.activeLayerId).toBe(layersFacade.activeLayerId);
    });
  });

  describe('toggleManageLayers', () => {
    it('should toggle manage layers', () => {
      layersFacade.isManageLayersVisible = signal(false);

      const subject = TestBed.inject(AnnotationLayersApiService);
      subject.toggleManageLayers();

      expect(layersFacade.toggleManageLayerSlider).toHaveBeenCalledWith(true);
    });
  });
});
