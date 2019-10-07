/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { DisplayIssue, IssueType } from '../models/display-issue';
import { Issue } from '../models/issue';
import { IssueDefinition } from '../models/issue-definition';

@Injectable({
    providedIn: 'root'
  })
export class DisplayIssueMapping {

    public ConvertAll(issues: Issue[], issueDefinitions: IssueDefinition[]): DisplayIssue[] {
        const displayIssues: DisplayIssue[] = [];
        issueDefinitions.forEach(issueDefinition => {
            issues.filter(e => e.id === issueDefinition.id).forEach(issue => {
                displayIssues.push(this.Convert(issue, issueDefinition));
            });
        }); 
        return displayIssues;
    }

    public Convert(issue: Issue, issueDefinition: IssueDefinition): DisplayIssue {
        const displayIssue: DisplayIssue = {
            name: issueDefinition.name,
            longName: issueDefinition.longName,
            description: issueDefinition.description,
            type: IssueType[issue.issueType],
            affectedEntities: issue.affectedEntities.join(' ')
        };
        return displayIssue;
    }
}
