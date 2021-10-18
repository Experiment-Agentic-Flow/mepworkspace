import { Component } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-annotation-layer',
  templateUrl: './annotation-layer.component.html',
  styleUrls: ['./annotation-layer.component.scss'],
})
export class AnnotationLayerComponent {
  enableLayerFeature$: Observable<boolean>;

  // TODO: Handle manage layer slider visible in state once data access is ready.
  isManageLayerVisible: BehaviorSubject<boolean> = new BehaviorSubject(false);
  isManageLayerVisible$ = this.isManageLayerVisible.asObservable();

  constructor(private stateService: StateService) {
    this.enableLayerFeature$ = this.stateService.featureLayers$;
  }

  onManageLayerClicked() {
    this.isManageLayerVisible.next(true);
  }

  onManageLayerCancelled() {
    this.isManageLayerVisible.next(false);
  }
}
