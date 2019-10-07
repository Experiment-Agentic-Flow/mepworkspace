/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { DisplayIssue, IssueType } from '../../models/display-issue';
import { IssueController } from '../../controllers/issue-controller';
import { Issue } from '../../models/issue';
import {
  IssueUIState,
  initialIssueUIState
} from '../../+state/issue-ui.states';
import { Store, select } from '@ngrx/store';
import { LoadIssues } from '../../+state/issue-ui.actions';
import { map } from 'rxjs/operators';
import { DisplayIssueMapping } from '../../services/display-issue-mapping.service';
import { getIssueUi } from '../../+state/issue-ui.selector';

@Component({
  selector: 'mep-issue-overview',
  templateUrl: './issue-overview.component.html',
  styleUrls: ['./issue-overview.component.scss']
})
export class IssueOverviewComponent implements OnInit {
  issues: DisplayIssue[] = [
    {
      type: IssueType.Error,
      name: 'NotConnectedEntity',
      longName: 'A disconnected bend',
      description: 'The bend element is disconnected',
      affectedEntities: 'Bend 12'
    },
    {
      type: IssueType.Error,
      name: 'NotConnectedEntity',
      longName: 'A disconnected bend',
      description: 'The bend element is disconnected',
      affectedEntities: 'Bend 15'
    },
    {
      type: IssueType.Warning,
      name: 'NotConnectedEntity',
      longName: 'A disconnected Pipe',
      description: 'The pipe element is disconnected',
      affectedEntities: 'Pipe 14, 16'
    },
    {
      type: IssueType.Information,
      name: 'NoConsumer',
      longName: 'No consumer',
      description: 'The model does not have consumers',
      affectedEntities: 'Model start points'
    },
    {
      type: IssueType.Error,
      name: 'NoStartPoint',
      longName: 'No start point defined',
      description: 'A model is expected to contain at least one start point',
      affectedEntities: 'Multiple consumers'
    }
  ];

  pissues: Issue[];

  constructor(
    private readonly storeIssues: Store<IssueUIState>,
    private readonly displayIssueMapping: DisplayIssueMapping
  ) {}

  ngOnInit() {
    this.storeIssues
      .pipe(
        select(getIssueUi),
        map(e => {
          if (e.issues.length !== 0) {
            return this.displayIssueMapping.ConvertAll(e.issues, e.issueDefinitions);
          }
        })
      ).subscribe(d => {
        this.issues = d;
      });

    this.storeIssues.dispatch(LoadIssues());
  }
}
