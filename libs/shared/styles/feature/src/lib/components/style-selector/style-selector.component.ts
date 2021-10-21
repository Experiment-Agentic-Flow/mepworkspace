import {Component, Input, Output, EventEmitter} from '@angular/core';
import { Style } from '@hcworkspace/data-models/estimate-models';
import { StylesFacade} from '@hcworkspace/shared/styles/data-access';

@Component({
  selector: 'mep-style-selector',
  templateUrl: './style-selector.component.html',
  styleUrls: ['./style-selector.component.scss'],
})
export class StyleSelectorComponent {
  isAlive = true;
  _selectedStyleId: string;
  manageStylesText = 'Manage Styles';

  @Input() set selectedStyle(style: string){
    this._selectedStyleId = style || 'default';
  };

  @Output() styleSelectionChanged = new EventEmitter<string>();

  constructor(public stylesFacade: StylesFacade) {}

  public onStyleSelectionChanged(style: Style){
    this.styleSelectionChanged.emit(style.id);
  }
}
