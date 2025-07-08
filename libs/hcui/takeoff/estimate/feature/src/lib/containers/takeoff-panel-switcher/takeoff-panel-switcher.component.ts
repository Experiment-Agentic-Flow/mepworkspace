import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TakeoffBottomPanelType } from '@hcworkspace/takeoff/estimate/model';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-takeoff-panel-switcher',
  templateUrl: './takeoff-panel-switcher.component.html',
  styleUrls: ['./takeoff-panel-switcher.component.scss'],
  standalone: false
})
export class TakeoffPanelSwitcherComponent {
  @Input() panelType: TakeoffBottomPanelType;
  @Input() isAutoFittingsEnabled: Observable<boolean>;
  @Input() hasGraphicalTakeoff: boolean;
  @Output() selectedItemId = new EventEmitter<string>();
  mockTakeoffPanelSwitcherComponent: any;
  
  onSelectItemId(id: string) {
    this.selectedItemId.emit(id);
  }

  get takeoffBottomPanelType() {
    return TakeoffBottomPanelType;
  }
}
