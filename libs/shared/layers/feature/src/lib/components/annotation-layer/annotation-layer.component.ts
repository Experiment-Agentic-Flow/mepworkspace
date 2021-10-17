import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-annotation-layer',
  templateUrl: './annotation-layer.component.html',
  styleUrls: ['./annotation-layer.component.scss']
})
export class AnnotationLayerComponent {
  enableLayerFeature$: Observable<boolean>;
  constructor( private stateService: StateService ) {
    this.enableLayerFeature$ = this.stateService.featureLayers$;
  }
}
