import { TestBed } from '@angular/core/testing';
import { MockStore } from '@ngrx/store/testing';
import { of } from 'rxjs';
import { AnnotationLayersApiService } from './annotation-layers-api.service';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { LayersFacade } from '../+state/layers.facade';
import { MockService } from 'ng-mocks';

describe('AutoRenameApiService', () => {
  
  beforeEach(() => {
    const layersFacade = MockService(LayersFacade);    
    
    TestBed.configureTestingModule({
      providers: [
        AnnotationLayersApiService, 
        { provide: LayersFacade, useValue: layersFacade },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('allActiveDrawings$', () => {
    it('should provide all drawings for the current estimate', () => {
      const layers = [{ id: '1' }, { id: '2' }] as LayerNode[];
      const layersFacade = TestBed.inject(LayersFacade);
      layersFacade.layers$ = of(layers);
      const subject = TestBed.inject(AnnotationLayersApiService);
      let returnedLayers: LayerNode[];

      subject.layers$.subscribe((allLayers) => (allLayers = returnedLayers));

      expect(layers).toEqual(returnedLayers);
    });
  });
});
