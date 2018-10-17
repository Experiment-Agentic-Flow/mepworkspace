import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { RestSystemService } from '../../services/rest-system.service';
import { System } from '../../models/system.model';



@Component({
  selector: 'mep-systemselector',
  templateUrl: './systemselector.component.html',
  styleUrls: ['./systemselector.component.scss']
})
export class SystemselectorComponent implements OnInit {

  @Input()
  isCreate: boolean;

  @Output()
  systemSelected: EventEmitter<any> = new EventEmitter();

  systems: System[];

  constructor(private materialsService: RestSystemService) { }

  ngOnInit() {
    this.systems = this.materialsService.getSystems();
  }

  onCustomItemCreating(data) {
    const newItem = data;
  }

  onSelectionChanged(system) {
    this.systemSelected.emit(system);
  }
  
}
