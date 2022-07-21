import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';
import { BehaviorSubject } from 'rxjs';

@Component({
  selector: 'mep-takeoff-audit-trail-attachments',
  templateUrl: './takeoff-audit-trail-attachments.component.html',
  styleUrls: ['./takeoff-audit-trail-attachments.component.scss'],
})
export class TakeoffAuditTrailAttachmentsComponent implements OnInit {
  @Input() estimateLineItem: EstimateLineItem;
  @Input() isSliderOpened: boolean;

  @Input() public panelHeight: string = null;
  @Input() public panelTopPosition: string = null;
  @Input() showBusy;

  @Output() formCanceled = new EventEmitter();

  shouldDeselectRow = new BehaviorSubject(false);

  constructor() {}

  ngOnInit() {}

  onCancelForm() {
    this.formCanceled.emit();
  }

  onSliderOpen() {}
}
