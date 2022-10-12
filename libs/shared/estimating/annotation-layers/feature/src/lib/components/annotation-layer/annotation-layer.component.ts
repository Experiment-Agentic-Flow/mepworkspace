import { Component, OnInit } from '@angular/core';
import { LayerNode, LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-annotation-layer',
  templateUrl: './annotation-layer.component.html',
  styleUrls: ['./annotation-layer.component.scss'],
})
export class AnnotationLayerComponent implements OnInit {
  enableLayerFeature$: Observable<boolean>;
  isManageLayerVisible$: Observable<boolean>;
  selectedAnnotationLayerId$: Observable<string>;

  constructor(private stateService: StateService, private layersFacade: LayersFacade) {
    this.enableLayerFeature$ = this.stateService.featureLayers$;
  }

  ngOnInit(): void {
    this.isManageLayerVisible$ = this.layersFacade.isManageLayersVisible$;
    this.selectedAnnotationLayerId$ = this.stateService.selectedAnnotationLayerId$;
  }

  onManageLayerClicked() {
    this.layersFacade.toggleManageLayerSlider(true);
  }

  onManageLayerClosed() {
    this.layersFacade.toggleManageLayerSlider(false);
  }

  onSelectedAnnotationLayerChanged(layer: LayerNode) {
    this.stateService.selectedAnnotationLayerChanged(layer.id);
  }
}
