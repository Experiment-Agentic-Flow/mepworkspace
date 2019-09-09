import { Component, OnInit } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/persist';

@Component({
  selector: 'mep-search-item',
  templateUrl: './search-item.component.html',
  styleUrls: ['./search-item.component.scss']
})
export class SearchItemComponent implements OnInit {
  featureFlagData$ = this.licenseFacade.featureFlagData$;

  constructor(private licenseFacade: LicenseFacade) {}

  ngOnInit() {}
}
