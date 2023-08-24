import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { HvacTakeoffToolbarOptions } from '../../models/HvacTakeoffToolbarOptions';

@Component({
  selector: 'mep-hvac-takeoff-toolbar',
  templateUrl: './hvac-takeoff-toolbar.component.html',
  styleUrls: ['./hvac-takeoff-toolbar.component.scss']
})
export class HvacTakeoffToolbarComponent implements OnInit {

  @Output() activeToolbarItemChange = new EventEmitter<HvacTakeoffToolbarOptions>();
  
  private _activeToolbarItem: HvacTakeoffToolbarOptions;
  get activeToolbarItem() {
    return this._activeToolbarItem;
  }

  @Input() set activeToolbarItem(value: HvacTakeoffToolbarOptions) {
    this._activeToolbarItem = value;
  }

  @Input() showAssemblies = false;

  constructor() { }

  ngOnInit(): void {
  }

  onHvacTakeoffToolbarItemClick(toolbarItem: HvacTakeoffToolbarOptions) {
    this._activeToolbarItem = toolbarItem;
    this.activeToolbarItemChange.emit(toolbarItem);
  }

  get toolbarOptions() {
    return HvacTakeoffToolbarOptions;
  }

}
