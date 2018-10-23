import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { RestSystemService } from '../../services/rest-system.service';
import { System } from '../../models/system.model';
import { NgSelectComponent } from '@ng-select/ng-select';

@Component({
  selector: 'mep-systemselector',
  templateUrl: './systemselector.component.html',
  styleUrls: ['./systemselector.component.scss']
})
export class SystemselectorComponent implements OnInit {
  
  @ViewChild(NgSelectComponent) selectBox: NgSelectComponent;

  @Output() systemSelected: EventEmitter<System> = new EventEmitter();
  systems: System[];
  selectedSystemId = 0;
  newSystemName: string;

  constructor(private materialsService: RestSystemService) {  }

  
  ngOnInit() {
    this.loadSystemMaterials();
    this.selectBox.open();
  }

  loadSystemMaterials() {
    this.systems = new Array<System>();

    const systemMaterials = this.materialsService.SystemMaterialList;

    systemMaterials.forEach(x => {
      const sysVar = new System();
      sysVar.id = x.systemId;
      sysVar.name = x.systemName;
      sysVar.color = x.systemColor;
      this.systems.push(sysVar);
    });
  }

  addTag(name) {
    return { name: name, tag: true };
  }

  onChange(system: System) {
    this.systemSelected.emit(system);
  }

  onSearch(search) {
    this.newSystemName = search;
  }

  onCreateCustomSystem() {
    const nextId = Math.max.apply(Math, this.systems.map(function (c) { return c.id; })) + 1;
    const addNew = new System();
    addNew.id = nextId;
    addNew.color = "red";
    addNew.name = this.newSystemName;
    this.systems.push(addNew);
    this.newSystemName = null;
    this.selectBox.close();
    this.selectBox.select(addNew);
    this.systemSelected.emit(addNew);
  }
}
