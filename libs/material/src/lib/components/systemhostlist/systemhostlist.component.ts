import { Component, OnInit, Input, ViewChild, Output, EventEmitter } from '@angular/core';
import { SystemMaterial } from '../../models/systemmaterial.model';
import { DxListComponent } from 'devextreme-angular';


@Component({
  selector: 'mep-systemhostlist',
  templateUrl: './systemhostlist.component.html',
  styleUrls: ['./systemhostlist.component.scss']
})
export class SystemhostlistComponent implements OnInit {

  @ViewChild(DxListComponent) list: DxListComponent;

  @Input() systemMaterialList: SystemMaterial[];
  @Output() isUpdating: EventEmitter<boolean> = new EventEmitter();
  @Output() deleteSystemMaterial: EventEmitter<string> = new EventEmitter();
  @Output() saveSystemMaterial: EventEmitter<SystemMaterial> = new EventEmitter();

  constructor() {  }

  ngOnInit() {
  }

  onItemSelected(e) {
    e.event.stopPropagation();
    const selected: SystemMaterial = e.itemData;
    selected.update = true;
    this.isUpdating.emit(true);
  }

  onSaveChanges(systemMaterial: SystemMaterial, i) {
    this.systemMaterialList[i].materialJointView = systemMaterial.materialJointView;
    this.systemMaterialList[i].update = false;
    this.saveSystemMaterial.emit(systemMaterial);
  }

  onCancelChanged(event, i) {
    this.systemMaterialList[i].update = false;
    this.isUpdating.emit(false);
  }

  onDeleteSystem(id: string, i) {
    this.systemMaterialList.splice(i, 1);
    this.deleteSystemMaterial.emit(id);
  }

  addSystem() {
  }

}

