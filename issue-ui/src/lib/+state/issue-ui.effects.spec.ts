/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { hot, cold } from '@nrwl/nx/testing';
import { Observable, ReplaySubject } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { IssueUIEffects } from './issue-ui.effects';
import { IssueUIState } from './issue-ui.states';
import {
    LoadIssues,
    LoadIssuesSuccess,
    LoadEntityDisplayNames,
    LoadIssuesNoContent,
    LoadIssueDefinitionsSuccess,
    LoadIssueDefinitions
} from './issue-ui.actions';
import { IssueController } from '../controllers/issue-controller';
import { Issue, IssueDefinition } from '../..';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';



let actions: Observable<any>;
let effects: IssueUIEffects;
let issueController: IssueController;
const initialState: IssueUIState = { issues: [], issueDefinitions: [], entityDisplayNames: [] };

describe('EffectsTests', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                { provide: IssueController, useClass: IssueControllerMock },
                provideMockStore({ initialState }),
                provideMockActions(() => actions),
                IssueUIEffects,
            ]
        });
    });

    it('Should be created', () => {
        effects = TestBed.get<IssueUIEffects>(IssueUIEffects);
        expect(effects).toBeTruthy();
    });


    it('loadIssues should load issues from IssueController', () => {
        effects = TestBed.get<IssueUIEffects>(IssueUIEffects);
        issueController = new IssueControllerMock();
        expectedIssues = [{ id: 'test', issueType: 'Error', affectedEntities: [] }];

        const loadIssueAction = LoadIssues({ page: 0 });
        actions = hot('-a', { a: loadIssueAction });

        expect(effects.loadIssues).toBeObservable(hot('-a',
            {
                a: LoadEntityDisplayNames({issues: expectedIssues})
            }
        ));

    });

    it('loadIssues should return LoadIssuesNoContent when no content is supplied', () => {
        effects = TestBed.get<IssueUIEffects>(IssueUIEffects);
        issueController = new IssueControllerMock();
        expectedIssues = null;

        const loadIssueAction = LoadIssues({ page: 0 });
        actions = hot('-a', { a: loadIssueAction });

        expect(effects.loadIssues).toBeObservable(hot('-a',
            {
                a: LoadIssuesNoContent()
            }
        ));
    });

    it('loadEntityDisplayNames should load displayNames', () => {
        effects = TestBed.get<IssueUIEffects>(IssueUIEffects);
        issueController = new IssueControllerMock();
        expectedIssues = [{ id: 'test', issueType: 'Error', affectedEntities: [] }];

        const expectedIssueMap: {issue: Issue, displayName: string}[] = [{issue: expectedIssues[0], displayName: ''}];
        const loadEntityDisplayNamesAction = LoadEntityDisplayNames({ issues: expectedIssues });
        actions = hot('-a', { a: loadEntityDisplayNamesAction });

        expect(effects.loadEntityDisplayNames).toBeObservable(hot('-a',
            {
                a: LoadIssuesSuccess({issueMap: expectedIssueMap})
            }
        ));
    });

    it('loadIssueDefinitions should load issueDefinitions', () => {
        effects = TestBed.get<IssueUIEffects>(IssueUIEffects);
        issueController = new IssueControllerMock();

        expectedIssueDefinition = {name: 'test', longName: 'test', id: 'test', description: '', tags: []};
        const loadIssueDefinitionsAction = LoadIssueDefinitions();
        actions = hot('-a', { a: loadIssueDefinitionsAction });

        expect(effects.loadIssueDefinitions).toBeObservable(hot('-a',
            {
                a: LoadIssueDefinitionsSuccess({issueDefinitions: [expectedIssueDefinition] })
            }
        ));
    });


});

export let expectedIssues: Issue[];
export let expectedIssueDefinition: IssueDefinition;

class IssueControllerMock extends IssueController {

    getIssues(page: number): Issue[] {
        return expectedIssues;
    }
    getIssueDefinitions(page: number): IssueDefinition[] {
        return page === 0 ? [expectedIssueDefinition] : null;
    }
    getAffectedEntityDisplayName(issue: Issue): string {
        return '';
    }
    onClick(issue: Issue): void {
        throw new Error('Method not implemented.');
    }
    onDoubleClick(issue: Issue): void {
        throw new Error('Method not implemented.');
    }
}
