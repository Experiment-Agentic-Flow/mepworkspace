import { Component, Input } from '@angular/core';
import { StateService } from '../../../application-services/state.service';

@Component({
  selector: 'mep-manage-annotation-layer',
  templateUrl: './manage-annotation-layer.component.html'
})
export class ManageAnnotationLayerComponent {
  @Input() isSliderOpened: boolean;

  constructor(private stateService: StateService) {}

  onCancel() {
    this.stateService.toggleManageLayerSlider.next(false);
  }
}
