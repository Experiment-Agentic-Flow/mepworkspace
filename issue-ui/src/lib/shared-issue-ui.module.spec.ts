/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { SharedIssueUiModule, LocalTranslateLoaderFactory } from './shared-issue-ui.module';
import { HttpClient } from '@angular/common/http';
import { IssueController, SignalHandler } from './controllers/issue-controller';
import { LocalTranslateLoader } from './services/local-translate-loader';

describe('SharedIssueUiModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedIssueUiModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedIssueUiModule).toBeDefined();
  });

  it('test HTTPLoadFactory method', () => {
    const httpClient: HttpClient = new HttpClient(null);
    const expectedTranslateLoader = new LocalTranslateLoader();

    const translateLoader = LocalTranslateLoaderFactory();

    expect(translateLoader).toEqual(expectedTranslateLoader);

  });

  it('Test forRoot method with ngrx root', () => {
    const expected = {
      ngModule: SharedIssueUiModule,
      providers: [{ provide: IssueController, useClass: IssueControllerMock }]
    };

    const actual = SharedIssueUiModule.forRoot(IssueControllerMock, true);

    expect(actual[2]).toEqual(expected);
  });

  it('Test forRoot method without ngrx root', () => {
    const expected = {
      ngModule: SharedIssueUiModule,
      providers: [{ provide: IssueController, useClass: IssueControllerMock }]
    };

    const actual = SharedIssueUiModule.forRoot(IssueControllerMock, false);

    expect(actual[0]).toEqual(expected);
  });

  class IssueControllerMock extends IssueController {
    setReloadIssuesHandler(reloadSignal: SignalHandler) {
      throw new Error('Method not implemented.');
    }
    getIssues(page: number): import('..').Issue[] {
      throw new Error('Method not implemented.');
    }
    getIssueDefinitions(page: number): import('..').IssueDefinition[] {
      throw new Error('Method not implemented.');
    }
    getAffectedEntityDisplayName(issue: import('..').Issue): string {
      throw new Error('Method not implemented.');
    }
    onClick(issue: import('..').Issue): void {
      throw new Error('Method not implemented.');
    }
    onDoubleClick(issue: import('..').Issue): void {
      throw new Error('Method not implemented.');
    }
  }
});


