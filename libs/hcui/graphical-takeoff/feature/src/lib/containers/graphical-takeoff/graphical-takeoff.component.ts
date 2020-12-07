import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'hcworkspace-graphical-takeoff',
  templateUrl: './graphical-takeoff.component.html',
  styleUrls: ['./graphical-takeoff.component.scss']
})
export class GraphicalTakeoffComponent implements OnInit {

  constructor() { }

  ngOnInit() {
  }

  onTakeOffToolbarSearch() {
    window.alert('Implement the SEARCH functionality here..');
  }

  onTakeOffToolbarAddCustomItem() {
    window.alert('Implement the CUSTOM-ITEM functionality here..');
  }

  onTakeOffToolbarAuditTrail() {
    window.alert('Implement the AUDIT-TRAIL functionality here..');
  }

}
