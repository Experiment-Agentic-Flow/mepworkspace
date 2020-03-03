import { Component, OnInit, Output, EventEmitter, Input } from '@angular/core';
import { EstimateViewModel, estimateStatus } from '@hcworkspace/data-models/estimate-models';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-edit-estimate-status',
  templateUrl: './edit-estimate-status.component.html',
  styleUrls: ['./edit-estimate-status.component.scss']
})
export class EditEstimateStatusComponent implements OnInit {
  @Input() estimateViewModel: EstimateViewModel;
  @Output() estimateStatus: EventEmitter<EstimateViewModel> = new EventEmitter();

  statusList: Array<{ statusKey: estimateStatus; localisedStatus: String }> = [
    { statusKey: 'Draft', localisedStatus: this.translocoService.translate('status.draft') },
    { statusKey: 'Pending', localisedStatus: this.translocoService.translate('status.pending') },
    { statusKey: 'Lost', localisedStatus: this.translocoService.translate('status.lost') },
    { statusKey: 'Won', localisedStatus: this.translocoService.translate('status.won') }
  ];

  currentStatus: String = 'Draft';

  constructor(private translocoService: TranslocoService) {}

  ngOnInit() {
    const estStatus = this.statusList.find(item => item.statusKey === this.estimateViewModel.status);
    if (estStatus) {
      this.currentStatus = estStatus.localisedStatus;
    }
  }

  onStatusChanged(event) {
    if (this.estimateViewModel.status !== event.item.statusKey) {
      this.estimateViewModel.status = event.item.statusKey;
      this.estimateStatus.emit(this.estimateViewModel);
    }
  }
}
