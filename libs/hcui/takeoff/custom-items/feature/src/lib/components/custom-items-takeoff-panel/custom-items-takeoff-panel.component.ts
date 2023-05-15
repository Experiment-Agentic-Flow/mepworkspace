import { Component, OnInit } from '@angular/core';
import { CustomItemsTakeoffFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';

@Component({
  selector: 'mep-custom-items-takeoff-panel',
  templateUrl: './custom-items-takeoff-panel.component.html',
  styleUrls: ['./custom-items-takeoff-panel.component.scss'],
})
export class CustomItemsTakeoffPanelComponent implements OnInit {
  constructor(private customItemsTakeoffFacade: CustomItemsTakeoffFacade) {}

  ngOnInit() {}
}
