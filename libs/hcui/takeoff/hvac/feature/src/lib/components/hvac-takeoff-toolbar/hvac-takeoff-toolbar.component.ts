import { Component, EventEmitter, Input, OnInit, Output, ChangeDetectionStrategy } from '@angular/core';
import { HvacTakeoffToolbarOptions } from '../../models/HvacTakeoffToolbarOptions';

@Component({
  selector: 'mep-hvac-takeoff-toolbar',
  templateUrl: './hvac-takeoff-toolbar.component.html',
  styleUrls: ['./hvac-takeoff-toolbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class HvacTakeoffToolbarComponent implements OnInit {
  @Output() activeToolbarOptionChange = new EventEmitter<HvacTakeoffToolbarOptions>();

  _activeToolbarOption: HvacTakeoffToolbarOptions;
  @Input() set activeToolbarOption(value: HvacTakeoffToolbarOptions) {
    this._activeToolbarOption = value;
  }

  constructor() {}

  ngOnInit(): void {}

  onHvacTakeoffToolbarItemClick(toolbarItem: HvacTakeoffToolbarOptions) {
    this.activeToolbarOptionChange.emit(toolbarItem);
  }

  get toolbarOptions() {
    return HvacTakeoffToolbarOptions;
  }
}
