import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { RestSystemService } from '../../services/rest-system.service';
import { System } from '../../models/system.model';

@Component({
  selector: 'mep-systemselector',
  templateUrl: './systemselector.component.html',
  styleUrls: ['./systemselector.component.scss']
})
export class SystemselectorComponent implements OnInit {

  @Output() systemSelected: EventEmitter<System> = new EventEmitter();
  systems: System[];

  constructor(private materialsService: RestSystemService) {  }

  ngOnInit() {
    this.loadSystemMaterials();
  }

  loadSystemMaterials() {
    this.systems = new Array<System>();

    const systemMaterials = this.materialsService.SystemMaterialList;

    systemMaterials.forEach(x => {
      const sysVar = new System;
      sysVar.id = x.systemId;
      sysVar.name = x.systemName;
      sysVar.color = x.systemColor;
      this.systems.push(sysVar);
    })
  }

  onCustomItemCreating(data) {
    const newItem = data;
  }

  onSelectionChanged(system : System) {
    this.systemSelected.emit(system);
  }

}
