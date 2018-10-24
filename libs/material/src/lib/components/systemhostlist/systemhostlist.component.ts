import { Component, OnInit, Input, ViewChild } from '@angular/core';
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

  constructor() {  }

  ngOnInit() {
  }

  onItemSelected(e) {
    e.event.stopPropagation();
    const selected: SystemMaterial = e.itemData;
    selected.update = true;
  }

  onSaveChanges(systemMaterial: SystemMaterial, i) {
    this.systemMaterialList[i].materialJointView = systemMaterial.materialJointView;
    this.systemMaterialList[i].update = false;
  }

  onCancelChanged(event, i) {
    this.systemMaterialList[i].update = false;
  }

  addSystem() {
  }

}

