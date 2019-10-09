/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { DisplayIssue, IssueType } from '../../models/display-issue';
import { IssueUIState } from '../../+state/issue-ui.states';
import { Store, select } from '@ngrx/store';
import { LoadIssues, LoadIssueDefinitions } from '../../+state/issue-ui.actions';
import { map } from 'rxjs/operators';
import { DisplayIssueMapping } from '../../services/display-issue-mapping.service';
import { getIssueUi } from '../../+state/issue-ui.selector';

@Component({
  selector: 'mep-issue-overview',
  templateUrl: './issue-overview.component.html',
  styleUrls: ['./issue-overview.component.scss']
})
export class IssueOverviewComponent implements OnInit {
  issues: DisplayIssue[];
  issuePage = 0;
  constructor(
    private readonly storeIssues: Store<IssueUIState>,
    private readonly displayIssueMapping: DisplayIssueMapping
  ) {}

  ngOnInit() {
    this.storeIssues
      .pipe(
        select(getIssueUi),
        map(e => this.displayIssueMapping.ConvertAll(e.issues, e.issueDefinitions, e.entityDisplayNames))
      ).subscribe(displayIssues => {
        this.issues = displayIssues;
      });

    this.storeIssues.dispatch(LoadIssueDefinitions());
    this.storeIssues.dispatch(LoadIssues({page: this.issuePage}));
  }

  loadMoreIssues() {
    this.issuePage++;
    this.storeIssues.dispatch(LoadIssues({page: this.issuePage}));
  }
}
