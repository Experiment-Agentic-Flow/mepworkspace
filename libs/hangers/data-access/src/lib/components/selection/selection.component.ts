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
  numberOfSelectedElements: string;
  options: SelectionOptions[];
  data: any;

  constructor(private readonly selectionService: SelectionService, private readonly router: DistributionRouter,
    private messageHandler: DotNetRequestMessageService) {
      this.options = selectionService.getSelectionOptions();
      this.data = new ArrayStore({
        data: this.options,
        key: "ID"
    });
    }

  ngOnInit() {
    this.numberOfSelectedElements = '0';
    this.options = this.selectionService.getSelectionOptions();
  }

  sendSelectionMethod(event: any) {
    if (event.selectedItem === null) {
      return;
    }

    this.numberOfSelectedElements = this.messageHandler.sendRequest('OnSelectionCommand', [event.selectedItem.ID]).result;
  }
}
