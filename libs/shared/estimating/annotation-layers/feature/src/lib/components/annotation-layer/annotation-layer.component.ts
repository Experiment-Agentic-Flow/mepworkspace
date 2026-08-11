import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { LayersFacade } from '@hcworkspace/shared/estimating/annotation-layers/data-access';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-annotation-layer',
  templateUrl: './annotation-layer.component.html',
  styleUrls: ['./annotation-layer.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AnnotationLayerComponent implements OnInit {
  selectedAnnotationLayerId$: Observable<string>;

  constructor(
    private annotationsApi: AnnotationsApi,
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
    this.annotationsApi.scheduleAnnotationGroupsUpdate(this.annotationsApi.selectedAnnotationGroups(), (group) => {
      group.annotations.forEach((annotation) => {
        annotation.layerId = layer.id;
      });
    });
  }
}
