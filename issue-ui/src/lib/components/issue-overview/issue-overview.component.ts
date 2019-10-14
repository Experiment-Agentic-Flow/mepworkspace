/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, ViewChild, OnInit, ChangeDetectorRef } from '@angular/core';
import { DisplayIssue, IssueType } from '../../models/display-issue';
import { DxDataGridComponent } from 'devextreme-angular/ui/data-grid';
import ArrayStore from 'devextreme/data/array_store';

@Component({
  selector: 'mep-issue-overview',
  templateUrl: './issue-overview.component.html',
  styleUrls: ['./issue-overview.component.scss'],
})
export class IssueOverviewComponent implements OnInit {
  typeHeaderFilters = [{text: 'Error', value: 1}, {text: 'Warning', value: 2}, {text: 'Information', value: 3}];

  @ViewChild(DxDataGridComponent, {static: false}) dataGrid: DxDataGridComponent;
  store: ArrayStore;
  showExtendedInformation = true;
  isGrouped = true;

  issues: DisplayIssue[] = [
    {
      id: 1,
      type: IssueType.Error,
      name: 'NotConnectedEntity',
      longName: 'A disconnected bend',
      description: 'The bend element is disconnected',
      affectedEntities: 'Bend 12'
    },
    {
      id: 2,
      type: IssueType.Error,
      name: 'NotConnectedEntity',
      longName: 'A disconnected bend',
      description: 'The bend element is disconnected',
      affectedEntities: 'Bend 15'
    },
    {
      id: 3,
      type: IssueType.Warning,
      name: 'NotConnectedEntity',
      longName: 'A disconnected Pipe',
      description: 'The pipe element is disconnected',
      affectedEntities: 'Pipe 14, 16'
    },
    {
      id: 4,
      type: IssueType.Information,
      name: 'NoConsumer',
      longName: 'No consumer',
      description: 'The model does not have consumers',
      affectedEntities: 'Model start points'
    },
    {
      id: 5,
      type: IssueType.Error,
      name: 'NoStartPoint',
      longName: 'No start point defined',
      description: 'A model is expected to contain at least one start point',
      affectedEntities: 'Multiple consumers'
    }];

  constructor(private cd: ChangeDetectorRef) {
    this.store = new ArrayStore({
        key: 'id',
        data: this.issues
    });
  }

  ngOnInit() {

  }

  onToolbarPreparing(e: any) {
    const toolbarItems = e.toolbarOptions.items;

    // Adds a new item
    toolbarItems.unshift({
        template: 'GroupedOnTemplate',
        location: 'Before'
    });
  }

  onRowPrepared(e: any) {
    if (e.rowType === 'data') {
      e.rowElement.title = e.data.longName;
    }
  }

  onContentReady(e: any) {
    this.isGrouped = e.element.querySelector('.dx-group-panel-item') != null;
  }

  onExtendedInfoClick() {
    this.showExtendedInformation = !this.showExtendedInformation;
    this.cd.detectChanges();
    this.dataGrid.instance.repaint();
  }
}
