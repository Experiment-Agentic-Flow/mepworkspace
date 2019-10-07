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
            const issues: Issue[] = this.issueController.getIssues(0);
            const issueDefinitions: IssueDefinition[] = this.issueController.getIssueDefinitions(0);

            return actions.LoadIssuesSuccess({issues, issueDefinitions});
        })
    ));

    constructor(
        private readonly actions$: Actions,
        private readonly issueController: IssueController
        ) {}
}
