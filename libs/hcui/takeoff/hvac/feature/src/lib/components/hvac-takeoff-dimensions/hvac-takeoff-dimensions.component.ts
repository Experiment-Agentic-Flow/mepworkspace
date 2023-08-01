import { Component, Input } from '@angular/core';
import { ContentSearchOptions } from '@hcworkspace/shared/content/unified-search/feature';

@Component({
  selector: 'mep-hvac-takeoff-dimensions',
  templateUrl: './hvac-takeoff-dimensions.component.html',
  styleUrls: ['./hvac-takeoff-dimensions.component.scss'],
})
export class HvacTakeoffDimensionsComponent {
  @Input() isRequired = false;

  constructor( ) { 
  }
}
