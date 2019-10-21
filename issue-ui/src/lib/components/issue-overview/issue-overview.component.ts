/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, ViewChild, OnInit, ChangeDetectorRef } from '@angular/core';
import { DisplayIssue, IssueType } from '../../models/display-issue';
import { IssueUIState } from '../../+state/issue-ui.states';
import { Store, select } from '@ngrx/store';
import { LoadIssues, LoadIssueDefinitions, OnDisplayIssueDoubleClick, OnDisplayIssueClick } from '../../+state/issue-ui.actions';
import { map } from 'rxjs/operators';
import { DisplayIssueMapping } from '../../services/display-issue-mapping.service';
import { getIssueUi } from '../../+state/issue-ui.selector';
import { DxDataGridComponent } from 'devextreme-angular/ui/data-grid';
import ArrayStore from 'devextreme/data/array_store';

@Component({
  selector: 'mep-issue-overview',
  templateUrl: './issue-overview.component.html',
  styleUrls: ['./issue-overview.component.scss']
})
export class IssueOverviewComponent implements OnInit {
  issues: DisplayIssue[];
  issuePage = 0;
  typeHeaderFilters = [{ text: 'Error', value: 1 }, { text: 'Warning', value: 2 }, { text: 'Information', value: 3 }];

  @ViewChild(DxDataGridComponent, { static: false }) dataGrid: DxDataGridComponent;
  store: ArrayStore;
  showExtendedInformation = true;
  isGrouped = true;

  constructor(private cd: ChangeDetectorRef,
              private readonly storeIssues: Store<IssueUIState>,
              private readonly displayIssueMapping: DisplayIssueMapping) {
  }

  ngOnInit() {
    this.storeIssues
      .pipe(
        select(getIssueUi),
        map(e => this.displayIssueMapping.ConvertAll(e.issues, e.issueDefinitions, e.entityDisplayNames))
      ).subscribe(displayIssues => {
        this.store = new ArrayStore({
          key: 'uniqueId',
          data: displayIssues
        });
      });

    this.storeIssues.dispatch(LoadIssueDefinitions());
    this.storeIssues.dispatch(LoadIssues({ page: this.issuePage }));
  }

  loadMoreIssues() {
    this.issuePage++;
    this.storeIssues.dispatch(LoadIssues({ page: this.issuePage }));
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

  onIssueDoubleClick(e: any) {
    if (e.rowType === 'data') {
      const displayIssue: DisplayIssue = e.data;
      this.storeIssues.dispatch(OnDisplayIssueDoubleClick({displayIssue}));
    }

  }

  onIssueClick() {
    const displayIssue: DisplayIssue = this.dataGrid.instance.getSelectedRowsData()[0];
    if (displayIssue !== undefined) {
      this.storeIssues.dispatch(OnDisplayIssueClick({displayIssue}));
    }
  }
}
