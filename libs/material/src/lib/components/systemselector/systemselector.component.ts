// import { DxSelectBoxComponent } from 'devextreme-angular';
import { Component, OnInit, Output, EventEmitter, Input, ViewChild } from '@angular/core';
import { RestSystemService } from '../../services/rest-system.service';
import { System } from '../../models/system.model';
import { NgSelectComponent } from '@ng-select/ng-select';

@Component({
  selector: 'mep-systemselector',
  templateUrl: './systemselector.component.html',
  styleUrls: ['./systemselector.component.scss']
})
export class SystemselectorComponent implements OnInit {

  
  // @ViewChild(DxSelectBoxComponent) selectBox: DxSelectBoxComponent;
  @ViewChild(NgSelectComponent) selectBox: NgSelectComponent;

  @Output() systemSelected: EventEmitter<System> = new EventEmitter();
  systems: System[];
  selectedSystemId = 0;
  newSystemName: string;
  

  // newSystemMessage = 'Create new system: ';
  // customSystemCheck = new RegExp('^\w+_$');
  // customSystemCheck = new RegExp('^\W+_$');

  // isvalidCharacter(key: string): boolean {
  //   return key.match(/[a-z0-9]/i) != null;
  // }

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


    // const addNew = new System();
    // addNew.id = 999;
    // addNew.name = this.newSystemMessage;
    // this.systems.push(addNew);
  }

  onChange(system: System) {
    this.systemSelected.emit(system);
  }

  // createSystem(event) {
  //   const addNew = new System();
  //   addNew.id = 999;
  //   addNew.name = event;
  //   this.systems.push(addNew);
  //   this.systemSelected.emit(addNew);
  // }

  onSearch(search) {
    this.newSystemName = search;
  }

  onCreateCustomSystem() {
    const addNew = new System();
    addNew.id = 999;
    addNew.name = this.newSystemName;
    this.systems.push(addNew);
    this.selectBox.close();
    this.selectBox.select(addNew);
    this.systemSelected.emit(addNew);
  }

  // onKeyPress(event) {
  //   const keyEvent = event.event;
  //   if (this.isvalidCharacter(keyEvent.key)) {
  //     const target = this.systems.find( x => x.id === 999);
  //     target.name = target.name + keyEvent.key;
  //   }
  // }

  // onSelectionChanged(system : System) {
  //   if (system.name.startsWith(this.newSystemMessage)) {
  //     const start = this.newSystemMessage.length;
  //     const customName = system.name.slice(start);
  //     // make sure it has alphanumerics
  //     system.name = customName;
  //     const target = this.systems.find( x => x.id === 999);
  //     target.name = customName;
  //     this.systemSelected.emit(system);


  //     // const result = this.customSystemCheck.test(customName);
  //     // if (result) {
  //     //   system.name = customName;
  //     //   this.systemSelected.emit(system);
  //     // }
  //   }
  //   else {
  //     this.systemSelected.emit(system);
  //   }
  // }
}
