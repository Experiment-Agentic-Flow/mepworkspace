import { Component, OnInit, Output, Input, EventEmitter } from '@angular/core';
import { SettingsLinks, SettingsSection } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';

@Component({
  selector: 'mep-settings-toolbar',
  templateUrl: './settings-toolbar.component.html',
  styleUrls: ['./settings-toolbar.component.scss'],
})
export class SettingsToolbarComponent implements OnInit {
  @Input() toolbarData: SettingsSection[];
  @Output() itemSelected = new EventEmitter<string>();

  constructor() { }

  ngOnInit() {
  }

  selectLink(selectedLink: SettingsLinks) {
    this.itemSelected.emit(selectedLink);
  }
}
