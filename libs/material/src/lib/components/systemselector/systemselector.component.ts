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

  onChange(system: any) {
    if (!(system instanceof System)) {

    }
    this.systemSelected.emit(system);
  }

  onSearch(search) {
    this.newSystemName = search;
  }
}
