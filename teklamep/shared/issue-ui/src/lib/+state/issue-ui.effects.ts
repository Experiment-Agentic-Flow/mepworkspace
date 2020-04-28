/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect, act } from '@ngrx/effects';
import { IssueController } from '../controllers/issue-controller';
import { map, withLatestFrom, max } from 'rxjs/operators';
import * as actions from '../+state/issue-ui.actions';
import { Issue } from '../..';
import { IssueDefinition } from '../models/issue-definition';
import { IssueUIState } from './issue-ui.states';
import { Store } from '@ngrx/store';
import { getIssueUi } from './issue-ui.selector';

@Injectable()
export class IssueUIEffects {
    loadIssues = createEffect(() => this.actions$.pipe(
        ofType(actions.LoadIssues),
        map((action) => {

            const resultIssues: Issue[] = [];
            let i = 0;
            while (true) {
                const controllerIssues = this.issueController.getIssues(i);
                if (controllerIssues == null) {
                    break;
                }

                controllerIssues.forEach(issue => {
                  resultIssues.push(issue);
                });
                i++;
            }

            return resultIssues !== null && resultIssues.length !== 0 ?
             actions.LoadEntityDisplayNames({issues: resultIssues}) : actions.LoadIssuesNoContent();
        })
    ));

    loadEntityDisplayNames = createEffect(() => this.actions$.pipe(
        ofType(actions.LoadEntityDisplayNames),
        map((action) => {

            const issueMap: {issue: Issue, displayName: string}[] = [];
            action.issues.forEach(issue => {
                issueMap.push({issue, displayName: this.issueController.getAffectedEntityDisplayName(issue)});
            });
            return actions.LoadIssuesSuccess({issueMap});
        })
    ));


    loadIssueDefinitions = createEffect(() => this.actions$.pipe(
       ofType(actions.LoadIssueDefinitions), map(action => {
            let issueDefinitions: IssueDefinition[] = [];
            let i = 0;
            while (true) {
                const controllerDefinitions = this.issueController.getIssueDefinitions(i);
                if (controllerDefinitions == null) {
                    break;
                }

                issueDefinitions = issueDefinitions.concat(controllerDefinitions);
                i++;
            }

            return actions.LoadIssueDefinitionsSuccess({issueDefinitions});
       })
    ));

    onDoubleClick = createEffect(() => this.actions$.pipe(
        ofType(actions.OnDisplayIssueDoubleClick),
        withLatestFrom(this.store.select(getIssueUi)),
        map(([action, storeState]) => {
            const issue: Issue = storeState.issues.find(e => e.uniqueId === action.displayIssue.uniqueId);

            if (issue !== undefined) {
               this.issueController.onDoubleClick(issue);
            }

            return actions.OnDisplayIssueDoubleClickCompleted();
        }))
    );

    onClick = createEffect(() => this.actions$.pipe(
        ofType(actions.OnDisplayIssueClick),
        withLatestFrom(this.store.select(getIssueUi)),
        map(([action, storeState]) => {
            const issue: Issue = storeState.issues.find(e => e.uniqueId === action.displayIssue.uniqueId);

            if (issue !== undefined) {
               this.issueController.onClick(issue);
            }

            return actions.OnDisplayIssueClickCompleted();
        }))
    );

    constructor(
        private readonly actions$: Actions,
        private readonly issueController: IssueController,
        private readonly store: Store<IssueUIState>,
    ) {}
}
