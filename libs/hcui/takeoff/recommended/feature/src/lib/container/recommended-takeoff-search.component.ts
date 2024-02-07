import { Component, Input, OnInit } from '@angular/core';


@Component({
  selector: 'mep-recommended-takeoff',
  templateUrl: './recommended-takeoff-search.component.html',
  styleUrls: ['./recommended-takeoff-search.component.scss'],
})
export class RecommendedTakeoffSearchComponent  {
  @Input() isAutoFittingsEnabled = false;

  constructor(
  ) {}
}