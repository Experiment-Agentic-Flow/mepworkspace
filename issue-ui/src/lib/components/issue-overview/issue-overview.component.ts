/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import { DisplayIssue, IssueType } from '../../models/display-issue';

@Component({
  selector: 'mep-issue-overview',
  templateUrl: './issue-overview.component.html',
  styleUrls: ['./issue-overview.component.scss'],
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
    }];

  constructor() {

  }

  ngOnInit() {

  }
}
