import { Component, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { Style } from '@hcworkspace/data-models/estimate-models';
import { StylesFacade} from '@hcworkspace/shared/styles/data-access';
import { NgSelectComponent } from '@ng-select/ng-select';

@Component({
  selector: 'mep-style-selector',
  templateUrl: './style-selector.component.html',
  styleUrls: ['./style-selector.component.scss'],
})
export class StyleSelectorComponent {
  @ViewChild('styleComponent') styleComponent: NgSelectComponent;
  isAlive = true;
  _selectedStyleId: string;

  @Input() set selectedStyle(styleId: string){
    this._selectedStyleId = styleId || 'default';
  };

  @Input() dropdownPosition: string = "auto";

  @Output() styleSelectionChanged = new EventEmitter<string>();

  constructor(public stylesFacade: StylesFacade, private router: Router) { }

  public onStyleSelectionChanged(style: Style){
    this.styleSelectionChanged.emit(style.id);
  }

  onManageStyleClicked() {
    this.router.navigate(['/settings'], { state: { tabName: 'stylesList' } });
  }

  onStyleClosed() {
    this.styleComponent.blur();
  }

  public openStyleSelector() {
    this.styleComponent.open();
  }
}
