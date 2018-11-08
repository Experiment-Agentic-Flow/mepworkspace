import { Configure } from '@hcworkspace/persist';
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
  @Output() deleteSystemMaterial: EventEmitter<any> = new EventEmitter();
  //@Output() deleteSystemMaterial = new EventEmitter<{id: string, index: number}>();
  @Output() saveSystemMaterial: EventEmitter<Configure> = new EventEmitter();
  selected: Configure;
  constructor() {  }

  ngOnInit() {
  }

  onItemSelected(e) {
    this.selected = e.itemData;
    this.selected.update = true;
    this.isUpdating.emit(true);
  }

  onSaveChanges(configured: Configure, i) {
    this.configuredSystems[i].update = false;
    this.saveSystemMaterial.emit(configured);
  }

  onCancelChanged(id: string, i) {
    this.configuredSystems[i].update = false;
    this.isUpdating.emit(false);
  }

  onDeleteSystem(id: string, i) {
    //this.configuredSystems.splice(i, 1);//let the effect do the splice
    //this.deleteSystemMaterial.emit(id);
    const idAndIndex = { id: id, index: i}
    this.deleteSystemMaterial.emit(idAndIndex);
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

