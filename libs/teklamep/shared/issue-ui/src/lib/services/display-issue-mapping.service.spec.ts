/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';

import { DisplayIssueMapping } from './display-issue-mapping.service';
import { IssueDefinition } from '../models/issue-definition';
import { DisplayIssue, IssueType } from '../models/display-issue';
import { UniqueIssue } from '../models/unique-issue';
import { EntityDisplayName } from '../models/entity-display-name';

describe('DisplayIssueMapping', () => {
    beforeEach(() => TestBed.configureTestingModule({}));

    it('should be created', () => {
      const service: DisplayIssueMapping = TestBed.get(DisplayIssueMapping);
      expect(service).toBeTruthy();
    });

    it('Should map string entities', () => {
        // Arrange
        const issue = createDefaultIssue();
        issue.affectedEntities = ['Entitya', 'EntityB', 'EntityC'];
        const issues: UniqueIssue[] = [issue];
        const issueDefintions: IssueDefinition[] = [createDefaultIssueDefinition()];
        const displayNames: EntityDisplayName[] = [{
            issueId: 1,
            name: 'Entitya, EntityB, EntityC'
        }];

        const service: DisplayIssueMapping = TestBed.get(DisplayIssueMapping);

        // Act
        const displayIssues: DisplayIssue[] = service.ConvertAll(issues, issueDefintions, displayNames);

        // Assert
        displayIssues.forEach(displayIssue => {
            assertIssue(issues[0], issueDefintions[0], displayIssue);
            expect(displayIssue.affectedEntities).toEqual(displayNames[0].name);
        });
    });

    it('Should map int entities', () => {
        // Arrange
        const issue = createDefaultIssue();
        issue.affectedEntities = [1, 2, 3];
        const issues: UniqueIssue[] = [issue];
        const issueDefintions: IssueDefinition[] = [createDefaultIssueDefinition()];
        const displayNames: EntityDisplayName[] = [{
            issueId: 1,
            name: '1,2,3'
        }];

        const service: DisplayIssueMapping = TestBed.get(DisplayIssueMapping);

        // Act
        const displayIssues: DisplayIssue[] = service.ConvertAll(issues, issueDefintions, displayNames);

        // Assert
        displayIssues.forEach(displayIssue => {
            assertIssue(issues[0], issueDefintions[0], displayIssue);
            expect(displayIssue.affectedEntities).toEqual(displayNames[0].name);
        });
    });

    it('Should not map entities with invalid issueType', () => {
        // Arrange
        const issue = createDefaultIssue();
        issue.issueType = 'invalidIssue';
        const issues: UniqueIssue[] = [issue];
        const issueDefintions: IssueDefinition[] = [createDefaultIssueDefinition()];
        const displayNames: EntityDisplayName[] = [{
            issueId: 1,
            name: '1,2,3'
        }];

        const service: DisplayIssueMapping = TestBed.get(DisplayIssueMapping);

        // Act
        const displayIssue: DisplayIssue[] = service.ConvertAll(issues, issueDefintions, displayNames);

        // Assert
        expect(displayIssue[0].type).toBeUndefined();
    });

    it('Should map multiple entities', () => {
        // Arrange
        const issues: UniqueIssue[] = [createDefaultIssue('Test2', 2), createDefaultIssue('Test1', 1)];
        const issueDefintions: IssueDefinition[] = [createDefaultIssueDefinition('Test1'), createDefaultIssueDefinition('Test2')];
        const displayName: EntityDisplayName[] = [createDefaultEntityDisplayName(1), createDefaultEntityDisplayName(2)];
        const service: DisplayIssueMapping = TestBed.get(DisplayIssueMapping);

        // Act
        const displayIssues: DisplayIssue[] = service.ConvertAll(issues, issueDefintions, displayName);

        // Assert
        expect(displayIssues.length).toEqual(2);
    });

    it('Should not map entities without issue definition', () => {
      // Arrange
      const issues: UniqueIssue[] = [createDefaultIssue('Test2', 2), createDefaultIssue('Test1', 1)];
      const issueDefintions: IssueDefinition[] = [createDefaultIssueDefinition('Test1')];
      const displayName: EntityDisplayName[] = [createDefaultEntityDisplayName(1), createDefaultEntityDisplayName(2)];
      const service: DisplayIssueMapping = TestBed.get(DisplayIssueMapping);

      // Act
      const displayIssues: DisplayIssue[] = service.ConvertAll(issues, issueDefintions, displayName);

      // Assert
      expect(displayIssues.length).toEqual(1);
  });
});

function assertIssue(expectedIssue: UniqueIssue, expectedIssueDefinition: IssueDefinition, actualIssue: DisplayIssue) {
    expect(expectedIssueDefinition.name).toEqual(actualIssue.name);
    expect(expectedIssueDefinition.longName).toEqual(actualIssue.longName);
    expect(expectedIssueDefinition.description).toEqual(actualIssue.description);
    expect(expectedIssue.issueType).toEqual(IssueType[actualIssue.type]);
}

function createDefaultIssue(id: string = 'id', uniqueId: number = 1): UniqueIssue {
    const issue: UniqueIssue = {
        uniqueId,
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

function createDefaultEntityDisplayName(issueId: number = 1) {
    const entityDisplayName: EntityDisplayName = {
        issueId,
        name: 'Test a'
    };
    return entityDisplayName;
}
