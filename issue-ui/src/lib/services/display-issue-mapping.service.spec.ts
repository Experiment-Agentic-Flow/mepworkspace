/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';

import { DisplayIssueMapping } from './display-issue-mapping.service';
import { Issue } from '../models/issue';
import { IssueDefinition } from '../models/issue-definition';
import { DisplayIssue, IssueType } from '../models/display-issue';

fdescribe('DisplayIssueMapping', () => {
    beforeEach(() => TestBed.configureTestingModule({}));

    it('should be created', () => {
      const service: DisplayIssueMapping = TestBed.get(DisplayIssueMapping);
      expect(service).toBeTruthy();
    });

    it('Should map string entities', () => {
        // Arrange
        const issue: Issue = createDefaultIssue();
        const issueDefintion: IssueDefinition = createDefaultIssueDefinition();
        issue.affectedEntities = ['Entitya', 'EntityB', 'EntityC'];
        const service: DisplayIssueMapping = TestBed.get(DisplayIssueMapping);

        // Act
        const displayIssue: DisplayIssue = service.Convert(issue, issueDefintion);

        // Assert
        issue.affectedEntities.forEach(entity => {
            expect(displayIssue.affectedEntities).toContain(entity);
        });
    });

    it('Should map int entities', () => {
        // Arrange
        const issue: Issue = createDefaultIssue();
        const issueDefintion: IssueDefinition = createDefaultIssueDefinition();
        issue.affectedEntities = [1, 2, 3];
        const service: DisplayIssueMapping = TestBed.get(DisplayIssueMapping);

        // Act
        const displayIssue: DisplayIssue = service.Convert(issue, issueDefintion);

        // Assert
        issue.affectedEntities.forEach(entity => {
            expect(displayIssue.affectedEntities).toContain(entity);
        });
    });

    it('Should not map entities with invalid issueType', () => {
        // Arrange
        const issue: Issue = createDefaultIssue();
        const issueDefintion: IssueDefinition = createDefaultIssueDefinition();
        issue.issueType = 'invalidIssue';
        const service: DisplayIssueMapping = TestBed.get(DisplayIssueMapping);

        // Act
        const displayIssue: DisplayIssue = service.Convert(issue, issueDefintion);

        // Assert
        expect(displayIssue.type).toBeUndefined();
    });

    it('Should map multiple entities', () => {
        // Arrange
        const issues: Issue[] = [createDefaultIssue('Test2'), createDefaultIssue('Test1')];
        const issueDefintions: IssueDefinition[] = [createDefaultIssueDefinition('Test1'), createDefaultIssueDefinition('Test2')];
        const service: DisplayIssueMapping = TestBed.get(DisplayIssueMapping);

        // Act
        const displayIssues: DisplayIssue[] = service.ConvertAll(issues, issueDefintions);

        // Assert
        expect(displayIssues.length).toEqual(2);
    });
});



function createDefaultIssue(id: string = 'id'): Issue {
    const issue: Issue = {
        id,
        affectedEntities: [],
        issueType: 'Error'
    };
    return issue;
}


function createDefaultIssueDefinition(id: string = 'id'): IssueDefinition {
    const issueDefintion: IssueDefinition = {
        id,
        name: 'Name',
        longName: 'LongName',
        description: 'Description',
        tags: []
    };
    return issueDefintion;
}
