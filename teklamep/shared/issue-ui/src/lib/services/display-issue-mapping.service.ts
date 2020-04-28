/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { DisplayIssue, IssueType } from '../models/display-issue';
import { IssueDefinition } from '../models/issue-definition';
import { UniqueIssue } from '../models/unique-issue';
import { EntityDisplayName } from '../models/entity-display-name';

@Injectable({
    providedIn: 'root'
  })
export class DisplayIssueMapping {

    public ConvertAll(issues: UniqueIssue[], issueDefinitions: IssueDefinition[], displayNames: EntityDisplayName[]): DisplayIssue[] {
        const displayIssues: DisplayIssue[] = [];

        // Make map of displaynames, to have algorithm O(n)
        const displayNamesMap = new Map();
        displayNames.forEach(displayName => {
          displayNamesMap.set(displayName.issueId, displayName.name);
        });

        // Make map of issue definitions, to have algorithm O(n)
        const issueDefinitionsMap = new Map();
        issueDefinitions.forEach(issueDefinition => {
          issueDefinitionsMap.set(issueDefinition.id, issueDefinition);
        });

        // Combine issuedefinitions, issues and displaynames into displayIssues
        issues.forEach(issue => {
            const entityDisplayName = displayNamesMap.get(issue.uniqueId);
            const issueDefinition = issueDefinitionsMap.get(issue.id);

            if (issueDefinition != null) {
              displayIssues.push(this.Convert(issue, issueDefinition, entityDisplayName));
            }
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
