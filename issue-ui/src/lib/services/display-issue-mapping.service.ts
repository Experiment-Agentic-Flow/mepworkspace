/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { DisplayIssue, IssueType } from '../models/display-issue';
import { Issue } from '../models/issue';
import { IssueDefinition } from '../models/issue-definition';
import { UniqueIssue } from '../models/unique-issue';
import { EntityDisplayName } from '../models/entity-display-name';

@Injectable({
    providedIn: 'root'
  })
export class DisplayIssueMapping {

    public ConvertAll(issues: UniqueIssue[], issueDefinitions: IssueDefinition[], displayNames: EntityDisplayName[]): DisplayIssue[] {
        const displayIssues: DisplayIssue[] = [];
        issueDefinitions.forEach(issueDefinition => {
            issues.filter(e => e.id === issueDefinition.id).forEach(issue => {
                const entityDisplayName = displayNames.find(e => e.issueId === issue.uniqueId);
                displayIssues.push(this.Convert(issue, issueDefinition, entityDisplayName.name));
            });
        });
        return displayIssues;
    }

    private Convert(issue: UniqueIssue, issueDefinition: IssueDefinition, displayName: string): DisplayIssue {
        const displayIssue: DisplayIssue = {
            uniqueId: issue.uniqueId,
            name: issueDefinition.name,
            longName: issueDefinition.longName,
            description: issueDefinition.description,
            type: IssueType[issue.issueType],
            affectedEntities: displayName
        };
        return displayIssue;
    }
}
