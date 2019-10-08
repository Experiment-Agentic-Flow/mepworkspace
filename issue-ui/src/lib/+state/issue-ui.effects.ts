/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { IssueController } from '../controllers/issue-controller';
import { map } from 'rxjs/operators';
import * as actions from '../+state/issue-ui.actions';
import { Issue } from '../..';
import { IssueDefinition } from '../models/issue-definition';

@Injectable()
export class IssueUIEffects {
    loadIssues = createEffect(() => this.actions$.pipe(
        ofType(actions.LoadIssues), map(action => {
            const issues: Issue[] = this.issueController.getIssues(action.page);
            return issues !== null ? actions.LoadIssuesSuccess({issues}) : actions.LoadIssuesFailed();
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

            return issueDefinitions !== null ?
             actions.LoadIssueDefinitionsSuccess({issueDefinitions}) :
             actions.LoadIssueDefinitionsFailed();
       })
    ));

    constructor(
        private readonly actions$: Actions,
        private readonly issueController: IssueController
        ) {}
}
