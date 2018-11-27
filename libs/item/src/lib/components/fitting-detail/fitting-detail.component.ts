import { Component, OnInit, Input, EventEmitter, Output, OnDestroy } from '@angular/core';
import { FittingDetail } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';

@Component({
  selector: 'mep-fitting-detail',
  templateUrl: './fitting-detail.component.html',
  styleUrls: ['./fitting-detail.component.scss']
})
export class FittingDetailComponent implements OnInit, OnDestroy {

  @Input() fittingDetail: Observable<FittingDetail>;
  @Output() addItemToCatalog: EventEmitter<any> = new EventEmitter();

  details: FittingDetail;
  alive: boolean;

  constructor() {
    this.alive = true;
   }

  ngOnInit() {
    this.fittingDetail.pipe( takeWhile(() => this.alive)) .subscribe( data => {
      this.details = data;
    });
   }

  addItem() {
    this.addItemToCatalog.emit();
  }

  ngOnDestroy() {
    this.alive = false;
  }
}

