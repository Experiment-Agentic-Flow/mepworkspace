import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-takeoff-panel-container',
  templateUrl: './takeoff-panel.component.html',
  styleUrls: ['./takeoff-panel.component.scss'],
  standalone: false
})
export class TakeoffPanelContainerComponent {
  @Input() panelType: TakeoffBottomPanelType;
  @Input() isAutoFittingsEnabled: Observable<boolean>;
  @Input() hasGraphicalTakeoff: boolean;
  @Output() selectedItemId = new EventEmitter<string>();
  
  onSelectItemId(id: string) {
    this.selectedItemId.emit(id);
  }

  get takeoffBottomPanelType() {
    return TakeoffBottomPanelType;
  }
}
