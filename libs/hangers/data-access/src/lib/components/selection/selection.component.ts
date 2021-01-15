/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';
import { DistributionRouter } from '../../distribution-router';
import { SelectionOptions, SelectionService } from './selection.service';
import ArrayStore from 'devextreme/data/array_store';

@Component({
  selector: 'mep-hangers-selection',
  templateUrl: './selection.component.html',
  styleUrls: ['./selection.component.scss']
})
export class SelectionComponent implements OnInit {
  numberOfSelectedElements: number;
  options: SelectionOptions[];

  constructor(
    private readonly selectionService: SelectionService,
    private readonly router: DistributionRouter,
    private messageHandler: DotNetRequestMessageService
  ) {
    this.options = selectionService.getSelectionOptions();
    this.numberOfSelectedElements = 0;
  }

  ngOnInit() {}

  sendSelectionMethod(event: any) {
    if (event.selectedItem === null) {
      return;
    }

    var requestResponse = this.messageHandler.sendRequest('OnSelectionCommand', [event.selectedItem.ID]);

    if (requestResponse === null) {
      return;
    }
    
    this.numberOfSelectedElements = requestResponse.result;
  }
}
