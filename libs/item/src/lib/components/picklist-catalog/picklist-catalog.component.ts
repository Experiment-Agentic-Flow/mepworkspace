import { takeWhile } from 'rxjs/operators';
import { FittingDetail, PartsBin } from '@hcworkspace/persist';
import { Component, OnInit, Input, OnDestroy } from '@angular/core';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-picklist-catalog',
  templateUrl: './picklist-catalog.component.html',
  styleUrls: ['./picklist-catalog.component.scss']
})
export class PicklistCatalogComponent implements OnInit, OnDestroy {

  @Input() partsBins: PartsBin[];
  alive = true;
  selectedFitting: FittingDetail;

  constructor() {  }

  ngOnInit() {
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
