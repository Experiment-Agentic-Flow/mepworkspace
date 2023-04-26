import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-custom-items-takeoff-panel',
  templateUrl: './custom-items-takeoff-panel.component.html',
  styleUrls: ['./custom-items-takeoff-panel.component.scss'],
})
export class CustomItemsTakeoffPanelComponent implements OnInit {
  constructor() {}

  ngOnInit() {}

  onTakeoffCommitted() {
    console.log('commit clicked');
  }
}
