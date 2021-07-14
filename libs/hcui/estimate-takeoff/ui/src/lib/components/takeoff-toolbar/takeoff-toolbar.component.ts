import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ToolbarOptions } from '../models/toolbar-options';

@Component({
  selector: 'mep-takeoff-toolbar',
  templateUrl: './takeoff-toolbar.component.html',
  styleUrls: ['./takeoff-toolbar.component.scss'],
})
export class TakeoffToolbarComponent {
  @Output() favoritesTakeoffClicked = new EventEmitter<any>();
  @Output() searchClicked = new EventEmitter<any>();
  @Output() addCustomItemClicked = new EventEmitter<any>();
  @Output() auditTrailClicked = new EventEmitter<any>();
  @Output() activeToolbarItemChange = new EventEmitter<ToolbarOptions>();

  @Input() showNextButton = false;
  @Input() nextButtonText: string;
  @Input() nextButtonRouterLink: string;
  @Input() showFavoritesTakeoff = false;
  @Input() showAuditTrail = true;
  @Input() isAddTakeoffDisabled = false;
  private _activeToolbarItem: ToolbarOptions;
  get activeToolbarItem() {
    return this._activeToolbarItem;
  }
  @Input() set activeToolbarItem(value: ToolbarOptions) {
    this._activeToolbarItem = value;
  }

  constructor() {}

  onTakeoffToolbarItemClick(toolbarItem: ToolbarOptions) {
    this._activeToolbarItem = toolbarItem;
    this.activeToolbarItemChange.emit(toolbarItem);

    switch (toolbarItem) {
      case ToolbarOptions.Favorites:
        this.favoritesTakeoffClicked.emit();
        break;
      case ToolbarOptions.AuditTrail:
        this.auditTrailClicked.emit();
        break;
      case ToolbarOptions.CustomItem:
        this.addCustomItemClicked.emit();
        break;
      case ToolbarOptions.Search:
        this.searchClicked.emit();
        break;
    }
  }

  get toolbarOptions() {
    return ToolbarOptions;
  }
}
