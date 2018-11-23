import { Component, OnInit, Input } from '@angular/core';
import { FittingDetail } from '@hcworkspace/persist';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-fitting-detail',
  templateUrl: './fitting-detail.component.html',
  styleUrls: ['./fitting-detail.component.scss']
})
export class FittingDetailComponent implements OnInit {

  @Input() fittingDetail: Observable<FittingDetail>;
  constructor() { }

  ngOnInit() { }

}
