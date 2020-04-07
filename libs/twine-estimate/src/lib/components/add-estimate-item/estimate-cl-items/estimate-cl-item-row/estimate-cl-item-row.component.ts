import { Component, OnInit, Input, ViewChild, ElementRef, Output, EventEmitter } from '@angular/core';
import { AddEstimateTakeOffItem } from '../../../../models/estimate-model';

@Component({
  selector: 'hcworkspace-estimate-cl-item-row',
  templateUrl: './estimate-cl-item-row.component.html',
  styleUrls: ['./estimate-cl-item-row.component.scss']
})
export class EstimateClItemRowComponent implements OnInit {
  @Input() isSelected: boolean;
  @Output() selectedItem = new EventEmitter<any>();

  @Input() item: AddEstimateTakeOffItem;

  @ViewChild('estimateCLItem', { static: false })
  set setCLItem(value: ElementRef) {
    this.item.divElement = value;
  }

  constructor() { }

  ngOnInit() { }
}
