import { Configure } from './../../models/configure.model';
import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { DxListComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-systemhostlist',
  templateUrl: './systemhostlist.component.html',
  styleUrls: ['./systemhostlist.component.scss']
})
export class SystemhostlistComponent implements OnInit {

  @ViewChild(DxListComponent) list: DxListComponent;

  @Input() configuredSystems: Configure[];
  @Output() isUpdating: EventEmitter<boolean> = new EventEmitter();
  @Output() deleteSystemMaterial: EventEmitter<string> = new EventEmitter();
  @Output() saveSystemMaterial: EventEmitter<Configure> = new EventEmitter();

  constructor() {  }

  ngOnInit() {
  }

  onItemSelected(e) {
    e.event.stopPropagation();
    const selected: Configure = e.itemData;
    selected.update = true;
    this.isUpdating.emit(true);
  }

  onSaveChanges(configured: Configure, i) {
    this.configuredSystems[i].update = false;
    this.saveSystemMaterial.emit(configured);
  }

  onCancelChanged(event, i) {
    this.configuredSystems[i].update = false;
    this.isUpdating.emit(false);
  }

  onDeleteSystem(id: string, i) {
    this.configuredSystems.splice(i, 1);
    this.deleteSystemMaterial.emit(id);
  }

  isValid = (systemName: string, id: string) => {
    return this.isSystemNameValid(systemName, id);
  }

  isSystemNameValid(systemName: string, id: string) : boolean {
    const selectedSystem = this.configuredSystems.find(p => p.systemName === systemName && p.id !== id );
    if (selectedSystem !== undefined) {
      return false;
    }
    return true;
  }
}

