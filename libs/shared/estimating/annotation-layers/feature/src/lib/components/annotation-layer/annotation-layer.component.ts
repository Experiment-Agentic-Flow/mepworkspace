import { Component, OnInit } from '@angular/core';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-annotation-layer',
  templateUrl: './annotation-layer.component.html',
  styleUrls: ['./annotation-layer.component.scss'],
  standalone: false,
})
export class AnnotationLayerComponent implements OnInit {
  selectedAnnotationLayerId$: Observable<string>;

  constructor(
    private stateService: StateService,
    private layersFacade: LayersFacade
  ) {}

  ngOnInit(): void {
    this.selectedAnnotationLayerId$ = this.stateService.selectedAnnotationLayerId$;
  }

  onManageLayerClicked() {
    this.layersFacade.toggleManageLayerSlider(true);
  }

  onSelectedAnnotationLayerChanged(layer: LayerNode) {
    this.stateService.selectedAnnotationLayerChanged(layer.id);
  }
}
