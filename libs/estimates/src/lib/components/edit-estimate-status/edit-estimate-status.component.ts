import { Component, OnInit } from '@angular/core';
import { statusRecord } from '@hcworkspace/persist';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-edit-estimate-status',
  templateUrl: './edit-estimate-status.component.html',
  styleUrls: ['./edit-estimate-status.component.scss']
})
export class EditEstimateStatusComponent implements OnInit {
  statusRecord: statusRecord = {
    Draft: this.translocoService.translate('status.draft'),
    Pending: this.translocoService.translate('status.pending'),
    Lost: this.translocoService.translate('status.lost'),
    Won: this.translocoService.translate('status.won')
  };

  statusList = Object.entries(this.statusRecord).map(([statusKey, statusValue]) => {
    return { status: statusKey, localisedStatus: statusValue };
  });

  constructor(private translocoService: TranslocoService) {}

  ngOnInit() {}
}
