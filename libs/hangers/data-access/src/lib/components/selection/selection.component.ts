/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { DistributionRouter } from '../../distribution-router';
import { SelectionService } from './selection.service';

@Component({
  selector: 'mep-hangers-selection',
  templateUrl: './selection.component.html',
  styleUrls: ['./selection.component.scss']
})
export class SelectionComponent implements OnInit {
  selectionOptions: string[];
  numberOfSelectedElements = 0;

  constructor(private readonly selectionService: SelectionService, private readonly router: DistributionRouter) {}

  ngOnInit() {
    this.selectionOptions = this.selectionService.getSelectionOptions();
  }

  sendSelectionMethod(event: any) {
    if (event.value === null) {
      return;
    }

    this.numberOfSelectedElements = this.router.onSwitchingSelection(event.value.toUpperCase()); //todo gfo - uppercase
  }
}
