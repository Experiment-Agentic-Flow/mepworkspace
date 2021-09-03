/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { HttpClient, HttpHandler } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Store, StoreModule } from '@ngrx/store';
import { of } from 'rxjs';
import { HttpMethod, HttpRequest } from '../models/http-request.model';
import { IssueDefinition } from '../models/issue-definition.model';
import { IssuePage } from '../models/issue-page.model';
import { Issue } from '../models/issue.model';
import { Ticket } from '../models/ticket.model';

import { HangersModelChecksService } from './hangers-model-checks.service';
import { HangerURLProvider } from './hangers-url-provider';
import { HttpService } from './http.service';
import { URLProvider } from './url.provider';

export class UrlProviderMock implements URLProvider {
  public getURL(): string {
    return 'url';
  }
}

describe('HangersModelChecksService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({})],
      providers: [
        HangerURLProvider,
        HttpHandler,
        HttpClient,
        HttpService,
        Store,
        { provide: URLProvider, useClass: UrlProviderMock },
        { provide: 'calculationApiURL', useValue: 'dummy-url-calculation' }
      ],
    })
  );

  it('should be created', () => {
    const service: HangersModelChecksService = TestBed.inject(HangersModelChecksService);
    expect(service).toBeTruthy();
  });

  it('runChecks should send request', async () => {
    // Arrange
    const httpService = TestBed.inject(HttpService);
    const urlService = TestBed.inject(HangerURLProvider);
    const clientService = TestBed.inject(HangersModelChecksService);
    const sessionId = '1234-1234-1234-1234';
    const expectedTicket: Ticket = {
      id: '1',
      status: 'in progress',
      job: 'testJob',
      propertySet: null,
    };
    const checkDefinitionKeys = ['FishCheck', 'OctopusCheck'];
    const expectedRequest: HttpRequest = {
      httpMethod: HttpMethod.POST,
      path: 'url/sessions/' + sessionId + '/check',
      body: { keys: checkDefinitionKeys },
    };
    spyOn(httpService, 'executeRequest').and.returnValue(of(expectedTicket));
    spyOn(urlService, 'getURL').and.returnValue('url');

    // Act
    const resultTicket$ = clientService.runChecks(sessionId, checkDefinitionKeys);

    // Assert
    resultTicket$.subscribe((resultTicket) => {
      expect(resultTicket).toEqual(expectedTicket);
    });
    expect(httpService.executeRequest).toHaveBeenCalledWith(expectedRequest);
  });

  it('getCheckIssues should send request', async () => {
    // Arrange
    const httpService = TestBed.inject(HttpService);
    const configService = TestBed.inject(HangerURLProvider);
    const clientService = TestBed.inject(HangersModelChecksService);
    const ticketId = '1234-1234-1234-1234';
    const page = 0;
    const issues: Issue[] = [{ id: 'IssueId', affectedEntities: [1, 2, 3], issueType: 'Test issue' }];
    const expectedRequest: HttpRequest = {
      httpMethod: HttpMethod.GET,
      path: 'url/modelchecks/' + ticketId + '/issues?Page=' + page,
      body: {},
    };
    spyOn(httpService, 'executeRequest').and.returnValue(of(issues));
    spyOn(configService, 'getURL').and.returnValue('url');

    // Act
    const resultTicket$ = clientService.getCheckIssues(ticketId, page);

    // Assert
    resultTicket$.subscribe((issuePage) => {
      expect(issuePage).toEqual(issues);
    });
    expect(httpService.executeRequest).toHaveBeenCalledWith(expectedRequest);
  });

  it('getCheckIssueDefinitions should send request', async () => {
    // Arrange
    const httpService = TestBed.inject(HttpService);
    const urlService = TestBed.inject(HangerURLProvider);
    const clientService = TestBed.inject(HangersModelChecksService);
    const ticketId = '1234-1234-1234-1234';
    const page = 0;
    const issueDefinition: IssueDefinition[] = [
      {
        definitions: [],
        id: 'dummyId',
        name: 'dummy name',
        longName: 'dummy longName',
        description: 'dummy desc',
        tags: [],
      },
    ];
    const expectedRequest: HttpRequest = {
      httpMethod: HttpMethod.GET,
      path: 'url/modelchecks/' + ticketId + '/issuedefinitions?Page=' + page,
      body: {},
    };
    spyOn(httpService, 'executeRequest').and.returnValue(of(issueDefinition));
    spyOn(urlService, 'getURL').and.returnValue('url');

    // Act
    const issueDefinitionsResults$ = clientService.getCheckIssueDefinitions(ticketId, page);

    // Assert
    issueDefinitionsResults$.subscribe((issueDef) => {
      expect(issueDef).toEqual(issueDefinition);
    });
    expect(httpService.executeRequest).toHaveBeenCalledWith(expectedRequest);
  });
});
