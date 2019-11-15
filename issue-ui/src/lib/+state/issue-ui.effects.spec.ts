/*
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { hot } from '@nrwl/nx/testing';
import { Observable } from 'rxjs';
import { TestBed } from '@angular/core/testing';
import { IssueUIEffects } from './issue-ui.effects';
import {
    LoadIssues,
    LoadIssuesSuccess,
    LoadEntityDisplayNames,
    LoadIssuesNoContent,
    LoadIssueDefinitionsSuccess,
    LoadIssueDefinitions,
    OnDisplayIssueDoubleClick,
    OnDisplayIssueClick,
    OnDisplayIssueDoubleClickCompleted,
    OnDisplayIssueClickCompleted
} from './issue-ui.actions';
import { IssueController, SignalHandler } from '../controllers/issue-controller';
import { Issue, IssueDefinition } from '../..';
import { provideMockStore } from '@ngrx/store/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { DisplayIssue, IssueType } from '../models/display-issue';
import { UniqueIssue } from '../models/unique-issue';



let actions: Observable<any>;
let effects: IssueUIEffects;
const expectedIssue: UniqueIssue =  {id: '1', uniqueId: 1, affectedEntities: [], issueType: '' };
const initialState = {
    IssueUi: {
        issues: [expectedIssue],
        issueDefinitions: [],
        entityDisplayNames: []
    }
};


describe('EffectsTests', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                { provide: IssueController, useClass: IssueControllerMock },
                provideMockStore({ initialState }),
                provideMockActions(() => actions),
                IssueUIEffects
            ],
        });
    });

    it('Should be created', () => {
        effects = TestBed.get<IssueUIEffects>(IssueUIEffects);
        expect(effects).toBeTruthy();
    });


    it('loadIssues should load issues from IssueController', () => {
        effects = TestBed.get<IssueUIEffects>(IssueUIEffects);
        expectedIssues = [{ id: 'test', issueType: 'Error', affectedEntities: [] }];

        const loadIssueAction = LoadIssues();
        actions = hot('-a', { a: loadIssueAction });

        expect(effects.loadIssues).toBeObservable(hot('-a',
            {
                a: LoadEntityDisplayNames({issues: expectedIssues})
            }
        ));

    });

    it('loadIssues should return LoadIssuesNoContent when no content is supplied', () => {
        effects = TestBed.get<IssueUIEffects>(IssueUIEffects);
        expectedIssues = null;

        const loadIssueAction = LoadIssues();
        actions = hot('-a', { a: loadIssueAction });

        expect(effects.loadIssues).toBeObservable(hot('-a',
            {
                a: LoadIssuesNoContent()
            }
        ));
    });

    it('loadEntityDisplayNames should load displayNames', () => {
        effects = TestBed.get<IssueUIEffects>(IssueUIEffects);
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

        expectedIssueDefinition = {name: 'test', longName: 'test', id: 'test', description: '', tags: []};
        const loadIssueDefinitionsAction = LoadIssueDefinitions();
        actions = hot('-a', { a: loadIssueDefinitionsAction });

        expect(effects.loadIssueDefinitions).toBeObservable(hot('-a',
            {
                a: LoadIssueDefinitionsSuccess({issueDefinitions: [expectedIssueDefinition] })
            }
        ));
    });

    it('OnDisplayIssueDoubleClick should call DoubleClick event', () => {
        effects = TestBed.get<IssueUIEffects>(IssueUIEffects);
        const service = TestBed.get(IssueController);
        const onDoubleClickSpy = spyOn(service, 'onDoubleClick').and.callThrough();

        const displayIssue: DisplayIssue = {
            name: 'test',
            uniqueId: 1,
            description: '',
            type: IssueType.Error,
            longName: 'test',
            affectedEntities: ''
        };
        const onDisplayIssueDoubleClickAction = OnDisplayIssueDoubleClick({ displayIssue });
        actions = hot('-a', { a: onDisplayIssueDoubleClickAction });

        expect(effects.onDoubleClick).toBeObservable(hot('-a',
            {
                a: OnDisplayIssueDoubleClickCompleted()
            }
        ));
        expect(onDoubleClickSpy).toHaveBeenCalled();
    });

    it('OnDisplayIssueDoubleClick should not call click event with undefined issue', () => {
        effects = TestBed.get<IssueUIEffects>(IssueUIEffects);
        const service = TestBed.get(IssueController);
        const onDoubleClickSpy = spyOn(service, 'onDoubleClick').and.callThrough();

        const displayIssue: DisplayIssue = {
            name: 'test',
            uniqueId: 9999,
            description: '',
            type: IssueType.Error,
            longName: 'test',
            affectedEntities: ''
        };
        const onDisplayIssueDoubleClickAction = OnDisplayIssueDoubleClick({ displayIssue });
        actions = hot('-a', { a: onDisplayIssueDoubleClickAction });

        expect(effects.onDoubleClick).toBeObservable(hot('-a',
            {
                a: OnDisplayIssueDoubleClickCompleted()
            }
        ));
        expect(onDoubleClickSpy).not.toHaveBeenCalled();
    });

    it('OnDisplayIssueClick should call click event', () => {
        effects = TestBed.get<IssueUIEffects>(IssueUIEffects);
        const service = TestBed.get(IssueController);
        const onClickSpy = spyOn(service, 'onClick').and.callThrough();

        const displayIssue: DisplayIssue = {
            name: 'test',
            uniqueId: 1,
            description: '',
            type: IssueType.Error,
            longName: 'test',
            affectedEntities: ''
        };
        const onIssueClickAction = OnDisplayIssueClick({ displayIssue });
        actions = hot('-a', { a: onIssueClickAction });

        expect(effects.onClick).toBeObservable(hot('-a',
            {
                a: OnDisplayIssueClickCompleted()
            }
        ));
        expect(onClickSpy).toHaveBeenCalled();
    });

    it('OnDisplayIssueClick should not call click event with undefined issue', () => {
        effects = TestBed.get<IssueUIEffects>(IssueUIEffects);
        const service = TestBed.get(IssueController);
        const onClickSpy = spyOn(service, 'onClick').and.callThrough();

        const displayIssue: DisplayIssue = {
            name: 'test',
            uniqueId: 9999,
            description: '',
            type: IssueType.Error,
            longName: 'test',
            affectedEntities: ''
        };
        const onIssueClickAction = OnDisplayIssueClick({ displayIssue });
        actions = hot('-a', { a: onIssueClickAction });

        expect(effects.onClick).toBeObservable(hot('-a',
            {
                a: OnDisplayIssueClickCompleted()
            }
        ));
        expect(onClickSpy).not.toHaveBeenCalled();
    });


});

export let expectedIssues: Issue[];
export let expectedIssueDefinition: IssueDefinition;

class IssueControllerMock extends IssueController {
    setReloadIssuesHandler(reloadSignal: SignalHandler) {
      // Not yet implemented
    }
    getIssues(page: number): Issue[] {
        return page === 0 ? expectedIssues : null;
    }
    getIssueDefinitions(page: number): IssueDefinition[] {
        return page === 0 ? [expectedIssueDefinition] : null;
    }
    getAffectedEntityDisplayName(issue: Issue): string {
        return '';
    }
    onClick(issue: Issue): void {

    }
    onDoubleClick(issue: Issue): void {

    }
}
