import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { RestSystemService } from '../../services/rest-system.service';
import { System } from '../../models/system.model';
import { Subscription } from 'rxjs';
import { OnDestroy } from '@angular/core';


@Component({
  selector: 'mep-systemselector',
  templateUrl: './systemselector.component.html',
  styleUrls: ['./systemselector.component.scss']
})
export class SystemselectorComponent implements OnInit, OnDestroy {

  @Input()
  isCreate: boolean;

  @Output()
  systemSelected: EventEmitter<any> = new EventEmitter();

  systems: System[];
  getSystemsMaterialsSubscription: Subscription;

  constructor(private materialsService: RestSystemService) {
    this.getSystemsMaterialsSubscription = this.materialsService.getSystemMaterials().subscribe(systemMaterialReturned => {
      if (systemMaterialReturned) {
        this.systems = new Array<System>();
        systemMaterialReturned.forEach(returnedSystem => {
          const sysVar = new System;
          sysVar.id = returnedSystem.systemId;
          sysVar.name = returnedSystem.systemName;
          sysVar.color = returnedSystem.systemColor;
          this.systems.push(sysVar);
        });
      }
    });
  }

  ngOnInit() {

  }

  onCustomItemCreating(data) {
    const newItem = data;
  }

  onSelectionChanged(system) {
    this.systemSelected.emit(system);
  }
  ngOnDestroy() {
    if (this.getSystemsMaterialsSubscription) {
      this.getSystemsMaterialsSubscription.unsubscribe();
    }
  }
}
