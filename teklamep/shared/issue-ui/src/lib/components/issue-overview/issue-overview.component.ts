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
  typeHeaderFilters = [];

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
      this.translateService.get('Filter_Loading').toPromise(),
      this.translateService.get('IssueType_Error').toPromise(),
      this.translateService.get('IssueType_Warning').toPromise(),
      this.translateService.get('IssueType_Information').toPromise(),
    ];

    Promise.all(translationPromises).then((translations) => {
      loadMessages(
        {
          en: {
            'dxList-selectAll': translations[0],
            'dxList-pageLoadingText': translations[1],
          }
        });

      this.typeHeaderFilters.push({ text: translations[2], value: 1 });
      this.typeHeaderFilters.push({ text: translations[3], value: 2 });
      this.typeHeaderFilters.push({ text: translations[4], value: 3 });

    });
  }

  createObserver(elements: Element[], method: (callBack: any) => void) {
    const observer = new MutationObserver(method);

    const config = {
      attributes: true,
      childList: true,
      characterData: false,
    };

    // tslint:disable-next-line: prefer-for-of
    for (let i = 0; i < elements.length; i++) {
      observer.observe(elements[i], config);
    }
  }

  onToolbarPreparing(e: any) {
    const toolbarItems = e.toolbarOptions.items;

    // Adds a new item
    toolbarItems.unshift({
        template: 'GroupedOnTemplate',
        location: 'Before'
    });

    // Create a MutationObserver on body for recognizing if the filter selection is created
    this.createObserver([document.body], (mutations) => {
      for (const mutation of mutations) {
        if (mutation.addedNodes[0] && mutation.addedNodes[0].className === 'dx-overlay-wrapper dx-header-filter-menu dx-popup-wrapper') {
          // Create a MutationObserver on .dx-scrollview-scrollbottom for recognizing if the filter selection is loaded
          this.createObserver(Array.from(document.getElementsByClassName('dx-scrollview-scrollbottom')), this.decodeFilterItemsHTML);
          break;
        }
      }
    });
  }

  decodeFilterItemsHTML() {
    const elements = document.getElementsByClassName('dx-list-item-content');
    // tslint:disable-next-line: prefer-for-of
    for (let i = 0; i < elements.length; i++) {
      const element = elements[i];
      if (!element.classList.contains('decoded')) {
        element.innerHTML = element.textContent;
        element.classList.add('decoded');
      }
    }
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
