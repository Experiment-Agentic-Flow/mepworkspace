import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { HvacTakeoffToolbarOptions } from '../../models/HvacTakeoffToolbarOptions';

@Component({
  selector: 'mep-hvac-takeoff-toolbar',
  templateUrl: './hvac-takeoff-toolbar.component.html',
  styleUrls: ['./hvac-takeoff-toolbar.component.scss']
})
export class HvacTakeoffToolbarComponent implements OnInit {

  @Output() activeToolbarOptionChange = new EventEmitter<HvacTakeoffToolbarOptions>();

  private _activeToolbarOption: HvacTakeoffToolbarOptions;
  get activeToolbarOption() {
    return this._activeToolbarOption;
  }

  @Input() set activeToolbarOption(value: HvacTakeoffToolbarOptions) {
    this._activeToolbarOption = value;
  }

  constructor() { }

  ngOnInit(): void {
  }

  onHvacTakeoffToolbarItemClick(toolbarItem: HvacTakeoffToolbarOptions) {
    this.activeToolbarOptionChange.emit(toolbarItem);
  }

  get toolbarOptions() {
    return HvacTakeoffToolbarOptions;
  }

}
