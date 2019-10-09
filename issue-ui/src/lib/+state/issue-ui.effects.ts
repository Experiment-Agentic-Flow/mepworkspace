/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Injectable } from '@angular/core';
import { Actions, ofType, createEffect } from '@ngrx/effects';
import { IssueController } from '../controllers/issue-controller';
import { map, withLatestFrom, max } from 'rxjs/operators';
import * as actions from '../+state/issue-ui.actions';
import { Issue } from '../..';
import { IssueDefinition } from '../models/issue-definition';
import { UniqueIssue } from '../models/unique-issue';
import { EntityDisplayName } from '../models/entity-display-name';
import { IssueUIState } from './issue-ui.states';
import { Store } from '@ngrx/store';
import { getIssueUi } from './issue-ui.selector';

@Injectable()
export class IssueUIEffects {
    loadIssues = createEffect(() => this.actions$.pipe(
        ofType(actions.LoadIssues),
        withLatestFrom(this.store$.select(getIssueUi)),
        map(([action, store]) => {

            const controllerIssues: Issue[] = this.issueController.getIssues(action.page);
            if (controllerIssues == null) {
                return actions.LoadIssuesFailed();
            }

            const issues: UniqueIssue[] = [...store.issues];
            const entityDisplayNames: EntityDisplayName[] = [...store.entityDisplayNames];
            let issueId: number = Math.max(...issues.map(e => e.uniqueId), 0);

            controllerIssues.forEach(controllerIssue => {
                issueId++;

                issues.push(this.CreateIssue(controllerIssue, issueId));
                entityDisplayNames.push(this.CreateEntityDisplayName(controllerIssue, issueId));
            });

            return issues !== null ? actions.LoadIssuesSuccess({issues, entityDisplayNames}) : actions.LoadIssuesFailed();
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

    CreateIssue(controllerIssue: Issue, issueId: number): UniqueIssue  {
        const uniqueIssue: UniqueIssue = {...controllerIssue, uniqueId: issueId };

        return uniqueIssue;
    }

    CreateEntityDisplayName(controllerIssue: Issue, issueId: number): EntityDisplayName {
        const displayName: string = this.issueController.getAffectedEntityDisplayName(controllerIssue);
        const entityDisplayName: EntityDisplayName = {issueId, name: displayName};

        return entityDisplayName;
    }

    constructor(
        private readonly actions$: Actions,
        private readonly issueController: IssueController,
        private readonly store$: Store<IssueUIState>,
    ) {}
}
