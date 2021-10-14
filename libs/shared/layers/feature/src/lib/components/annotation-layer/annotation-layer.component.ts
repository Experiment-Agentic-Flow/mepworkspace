import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-annotation-layer',
  templateUrl: './annotation-layer.component.html',
  styleUrls: ['./annotation-layer.component.scss'],
})
export class AnnotationLayerComponent implements OnInit, OnDestroy {
  enableLayerFeature$: Observable<boolean>;
  isManageLayerVisible = false;

  constructor(private stateService: StateService) {
    this.enableLayerFeature$ = this.stateService.featureLayers$;
  }

  ngOnInit(): void {
    this.stateService.toggleManageLayerSlider.subscribe({
      next: (visible) => (this.isManageLayerVisible = visible),
    });
  }

  onManageLayerClicked() {
    this.stateService.toggleManageLayerSlider.next(true);
  }

  ngOnDestroy(): void {
    this.stateService.toggleManageLayerSlider.next(false);
  }
}
