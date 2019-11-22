/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, ViewChild, OnInit, ChangeDetectorRef } from '@angular/core';
import { DisplayIssue, IssueType } from '../../models/display-issue';
import { IssueUIState } from '../../+state/issue-ui.states';
import { Store, select } from '@ngrx/store';
import { LoadIssueDefinitions, LoadIssues, OnDisplayIssueDoubleClick, OnDisplayIssueClick } from '../../+state/issue-ui.actions';
import { map } from 'rxjs/operators';
import { DisplayIssueMapping } from '../../services/display-issue-mapping.service';
import { getIssueUi } from '../../+state/issue-ui.selector';
import { DxDataGridComponent } from 'devextreme-angular/ui/data-grid';
import ArrayStore from 'devextreme/data/array_store';
import { loadMessages } from 'devextreme/localization';
import { TranslateService } from '@ngx-translate/core';
import { IssueController } from '../../controllers/issue-controller';

@Component({
  selector: 'mep-issue-overview',
  templateUrl: './issue-overview.component.html',
  styleUrls: []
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
              private readonly displayIssueMapping: DisplayIssueMapping,
              private readonly translateService: TranslateService,
              private readonly issueController: IssueController) {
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

    // Register on issuechanged event and reload issues when emitted
    this.issueController.issuesChanged.subscribe(() => {
      this.storeIssues.dispatch(LoadIssueDefinitions());
      this.storeIssues.dispatch(LoadIssues());

      if (this.dataGrid != null && this.dataGrid.instance != null) {
        this.dataGrid.instance.deselectRows(this.dataGrid.instance.getSelectedRowKeys());
      }
    });

    // Do the initial load
    this.issueController.issuesChanged.emit();

    this.loadTranslations();
  }

  loadTranslations() {
    const translationPromises = [
      this.translateService.get('Filter_SelectAll').toPromise(),
      this.translateService.get('Filter_Loading').toPromise()
    ];

    Promise.all(translationPromises).then((translations) => {
      loadMessages(
        {
          en: {
            'dxList-selectAll': translations[0],
            'dxList-pageLoadingText': translations[1],
          }
        });
    });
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
