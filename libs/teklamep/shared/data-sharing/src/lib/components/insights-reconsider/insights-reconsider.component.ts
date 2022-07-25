/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Input, OnInit } from '@angular/core';
import { DataSharingService } from '../../services/data-sharing-service';

@Component({
  selector: 'mep-insights-reconsider',
  templateUrl: './insights-reconsider.component.html',
  styleUrls: ['./insights-reconsider.component.scss'],
})
export class InsightsReconsiderComponent implements OnInit {
  constructor(private dataSharingService: DataSharingService) {}

  @Input() consent = false;

  ngOnInit(): void {}

  reconsider() {
    this.dataSharingService.showModal(this.consent);
  }
}
