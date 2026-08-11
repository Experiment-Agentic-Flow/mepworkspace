import { Component, Input, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { TakeoffItemBasicDetail } from './takeoff-item-basic-detail.model';

@Component({
  selector: 'mep-takeoff-item-basic-detail',
  templateUrl: './takeoff-item-basic-detail.component.html',
  styleUrls: ['./takeoff-item-basic-detail.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TakeoffItemBasicDetailComponent implements OnInit {
  @Input() itemDetails: TakeoffItemBasicDetail = { description: '', catalogNumber: '', size: '' };
  @Input() showOnlyItemDescription = false;
  constructor() {}

  ngOnInit(): void {}

  getDisplayValue(value) {
    return value || '--';
  }
}
