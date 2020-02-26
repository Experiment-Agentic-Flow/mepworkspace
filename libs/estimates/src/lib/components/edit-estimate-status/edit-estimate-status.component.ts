import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { EstimateViewModel, statusRecord } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-edit-estimate-status',
  templateUrl: './edit-estimate-status.component.html',
  styleUrls: ['./edit-estimate-status.component.scss']
})
export class EditEstimateStatusComponent implements OnInit {
  @Input() estimateViewModel: EstimateViewModel;
  @Output() estimateStatus: EventEmitter<EstimateViewModel> = new EventEmitter();

  statusRecord: statusRecord = {
    Draft: this.translocoService.translate('status.draft'),
    Pending: this.translocoService.translate('status.pending'),
    Lost: this.translocoService.translate('status.lost'),
    Won: this.translocoService.translate('status.won')
  };

  statusList = Object.entries(this.statusRecord).map(([statusKey, statusValue]) => {
    return { status: statusKey, localisedStatus: statusValue };
  });

  currentStatus: string;

  constructor(private translocoService: TranslocoService) {}

  ngOnInit() {
    this.currentStatus = this.estimateViewModel.status;
  }

  onStatusChanged(event) {
    if (this.estimateViewModel.status !== event.value) {
      this.estimateViewModel.status = event.value;
      this.estimateStatus.emit(this.estimateViewModel);
    }
  }
}
