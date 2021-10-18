import { Component, OnInit } from '@angular/core';
import { LayersFacade } from '@hcworkspace/shared/layers/data-access';
import { BehaviorSubject, Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-annotation-layer',
  templateUrl: './annotation-layer.component.html',
  styleUrls: ['./annotation-layer.component.scss'],
})
export class AnnotationLayerComponent implements OnInit {
  enableLayerFeature$: Observable<boolean>;
  isManageLayerVisible$ : Observable<boolean>;

  constructor(private stateService: StateService, private layersFacade: LayersFacade) {
    this.enableLayerFeature$ = this.stateService.featureLayers$;
  }
 
  ngOnInit(): void {
    this.isManageLayerVisible$ = this.layersFacade.isManageLayersVisible$;
  }
 
  onManageLayerClicked() {
    this.layersFacade.toggleManageLayerSlider(true);
  }

  onManageLayerCancelled() {
    this.layersFacade.toggleManageLayerSlider(false);
  }
}
