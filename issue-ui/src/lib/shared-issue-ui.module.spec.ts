/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, TestBed } from '@angular/core/testing';
import { SharedIssueUiModule, HttpLoaderFactory } from './shared-issue-ui.module';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { IssueController } from './controllers/issue-controller';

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
    const expectedTranslateLoader = new TranslateHttpLoader(
      httpClient,
      'assets/i18n/',
      '.json'
    );

    const translateLoader = HttpLoaderFactory(httpClient);

    expect(translateLoader).toEqual(expectedTranslateLoader);

  });

  it('Test forRoot method', () => {
    const expected = {
      ngModule: SharedIssueUiModule,
      providers: [{ provide: IssueController, useClass: IssueControllerMock }]
    };

    const actual = SharedIssueUiModule.forRoot(IssueControllerMock);

    expect(actual).toEqual(expected);
  });

  class IssueControllerMock extends IssueController {
    getIssues(page: number): import('..').Issue[] {
      throw new Error('Method not implemented.');
    } getIssueDefinitions(page: number): import('..').IssueDefinition[] {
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


