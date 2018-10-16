import { Component, OnInit } from '@angular/core';
import { RestSystemService } from '../../services/rest-system.service';
import { System } from '../../models/system.model';



@Component({
  selector: 'mep-systemselector',
  templateUrl: './systemselector.component.html',
  styleUrls: ['./systemselector.component.scss']
})
export class SystemselectorComponent implements OnInit {

  public isCreate = true;

  systems: System[];

  constructor(private materialsService: RestSystemService) { }

  ngOnInit() {
    this.systems = this.materialsService.getSystems();
  }

  onCustomItemCreating(data) {
    const newItem = data;
  }
  
}
