import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AnnotationLayersApiService } from './annotation-layers-api.service';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { LayersFacade } from '../+state/layers.facade';
import { MockService } from 'ng-mocks';

describe('AnnotationLayersApiService', () => {
  
  beforeEach(() => {
    const layersFacade = MockService(LayersFacade);    
    
    TestBed.configureTestingModule({
      providers: [
        AnnotationLayersApiService, 
        { provide: LayersFacade, useValue: layersFacade },
      ],
    });
  });

  describe('layers$', () => {
    it('should provide all layers', () => {
      const layers = [{ id: '1' }, { id: '2' }] as LayerNode[];
      const layersFacade = TestBed.inject(LayersFacade);
      layersFacade.layers$ = of(layers);
      const subject = TestBed.inject(AnnotationLayersApiService);
      let returnedLayers = [];

      subject.layers$.subscribe((allLayers) => returnedLayers.push(allLayers));

      expect(returnedLayers[0]).toEqual([{ id: '1' }, { id: '2' }]);
    });
  });
});
