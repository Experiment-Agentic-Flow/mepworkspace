import { Component, OnInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { RestSystemService } from '@hcworkspace/persist';
import { System } from '@hcworkspace/persist';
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
  newSystemName: string;

  constructor(private materialsService: RestSystemService) {  }

  
  ngOnInit() {
    this.loadSystemMaterials();
    this.selectBox.open();
  }

  loadSystemMaterials() {
    this.systems = new Array<System>();

    //devnote: must be context: TENANT because that's our inventory
    //of systems in our list; only when the system is saved does it
    //create an ESTIMATE contect record of the chosen system
    const systemMaterials = this.materialsService.ConfigureMaterialList;

    systemMaterials.forEach(x => {
      const sysVar = new System();
      sysVar.id = x.id;
      sysVar.name = x.systemName;
      sysVar.color = x.systemColor;
      this.systems.push(sysVar);
    });
  }

  addTag(name) {
    return { name: name, tag: true };
  }

  onChange(system: any) {
    this.systemSelected.emit(system);
  }

  onSearch(search) {
    this.newSystemName = search;
  }
}
