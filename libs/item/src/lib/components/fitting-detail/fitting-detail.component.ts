import { flatMap } from 'rxjs/operators';
import { Component, OnInit } from '@angular/core';
import { ItemService, FittingDetail } from '@hcworkspace/persist';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-fitting-detail',
  templateUrl: './fitting-detail.component.html',
  styleUrls: ['./fitting-detail.component.scss']
})
export class FittingDetailComponent implements OnInit {

  fittingDetail: Observable<FittingDetail>;
  constructor(private itemsService: ItemService) { }

  ngOnInit() {

    this.fittingDetail = this.itemsService.onFittingSelected.pipe(
      flatMap(id => {
        return this.itemsService.getFittingDetail(id)
      })
    );
  }

}
