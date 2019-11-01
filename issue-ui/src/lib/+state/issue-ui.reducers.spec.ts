// /*!
//  * Copyright (c) Trimble Inc. All rights reserved
//  */

// import { initialIssueUIState } from './issue-ui.states';
// import { LoadIssuesSuccess, LoadIssueDefinitionsSuccess } from './issue-ui.actions';
// import { Issue } from '../..';
// import { loadIssuesReducer, reducerIssueUI } from './issue-ui.reducers';
// import { IssueDefinition } from '../models/issue-definition';
// import { UniqueIssue } from '../models/unique-issue';


// export const expectedIssueDefinition: IssueDefinition[] = [
//     {
//         id: 'test',
//         name: 'Test',
//         longName: 'test',
//         description: 'test',
//         tags: []
//     }];

// describe('ReducerTests', () => {
//     let expectedIssues: Issue[];

//     beforeAll( () => {
//         expectedIssues = [{ id: 'test', issueType: 'Error', affectedEntities: [] }];
//     });

//     it('LoadIssuesSuccess reducer test', () => {
//         const initState = {
//             issues: [],
//             entityDisplayNames: [],
//             issueDefinitions: [],
//         };
//         const issueMap: { issue: Issue, displayName: string }[] = [{ issue: expectedIssues[0], displayName: '' }];

//         const loadIssuesSucces = LoadIssuesSuccess({ issueMap });
//         const newState = reducerIssueUI(initState, loadIssuesSucces);

//         newState.issues.forEach(issue => {
//             expect(issue.id).toEqual(expectedIssues[0].id);
//         });
//     });

//     it('LoadIssuesSuccess with existing test', () => {
//         const initState = {
//             issues: [],
//             entityDisplayNames: [],
//             issueDefinitions: [],
//         };
//         const exsistingIssue: UniqueIssue = {issueType: '', uniqueId: 2, affectedEntities: [], id: 'testId'};
//         initState.issues.push(exsistingIssue);
//         const issueMap: { issue: Issue, displayName: string }[] = [{ issue: expectedIssues[0], displayName: '' }];

//         const loadIssuesSucces = LoadIssuesSuccess({ issueMap });
//         const newState = reducerIssueUI(initState, loadIssuesSucces);

//         expect(newState.issues.length).toBe(2);
//         expect(newState.issues[0].uniqueId).toBe(2);
//         expect(newState.issues[1].uniqueId).toBe(3);
//     });

//     it('LoadIssueDefinitionsSuccess reducer test', () => {
//         const initState = {
//             issues: [],
//             entityDisplayNames: [],
//             issueDefinitions: [],
//         };
//         const issueDefinitions: IssueDefinition[] = expectedIssueDefinition;

//         const loadIssuedefinitionsSucces = LoadIssueDefinitionsSuccess({ issueDefinitions });
//         const newState = reducerIssueUI(initState, loadIssuedefinitionsSucces);

//         newState.issueDefinitions.forEach(issueDefinition => {
//             expect(issueDefinition.id).toEqual(expectedIssues[0].id);
//         });
//     });

// });

