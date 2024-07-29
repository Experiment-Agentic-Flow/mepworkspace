/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, getTestScheduler, hot } from 'jasmine-marbles';

import { HangersPrepareEffects } from './hangers-prepare.effects';
import * as prepareActions from './hangers-prepare.actions';
import * as startActions from './hangers-start.actions';
import { map, Observable, of, throwError } from 'rxjs';
import { HangersPropertiesClientService } from '../services/hangers-properties-client.service';
import { ReturnCodes, TransferStatus } from '../models/transfer-status.model';
import { ClientController } from '../services/client-controller';
import { Store, StoreModule } from '@ngrx/store';
import { HangersModelChecksService } from '../services/hangers-model-checks.service';
import { Ticket } from '../models/ticket.model';
import { HangersState } from './hangers.reducer';
import { HangersUiClientService } from '../services/hangers-ui-client.service';
import { Issue } from '../models/issue.model';
import { IssueDefinition } from '../models/issue-definition.model';
import { IssueTypes } from '../models/issue-types.model';

describe('Hangers Prepare Distribution Effects Tests', () => {

  let actions: Observable<any>;

  beforeEach(() => {
    jasmine.clock().uninstall();
    jasmine.clock().install();
    const initialState = {
      hangers: {
        accessToken: '',
        sessionId: '',
        distributionKey: '',
        progressStatus: '',
        prepareStatus: '',
        issues: [],
        platformURL: '',
        hangersOptions: {
          TableName: '',
          EqualDistances: false,
          DistanceFromFitting: 0.0,
        },
        hangersOptionsLoaded: false,
      },
    };

    const hangersUIClientService: HangersUiClientService = <any>{
      getDistributionStatus() {},
      getTicketFromSession() {},
      startDistribution() {}
    }
  
    const hangersPropertiesClientService: HangersPropertiesClientService = <any>{
      getProperties() {},
    }
  
    const hangersModelChecksService: HangersModelChecksService = <any>{
      runChecks() {},
      getCheckIssues() {},
      getCheckIssueDefinitions() {},
    }
  
    const clientController: ClientController = <any>{
      getTransferStatus() {},
      getSessionId() {},
      isAvailable() {},
    }
  
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, StoreModule.forRoot({})],
      providers: [
        provideMockActions(() => actions),
        HangersPrepareEffects,
        provideMockStore({ initialState }),
        { provide: ClientController, useFactory: () => clientController  },
        { provide: HangersModelChecksService, useFactory: () => hangersModelChecksService },
        { provide: HangersUiClientService, useFactory: () => hangersUIClientService },
        { provide: HangersPropertiesClientService, useFactory: () => hangersPropertiesClientService },
      ],
    });
  });

  afterEach(() => {
    jasmine.clock().uninstall();
  });

  it('LoadUserPreferences should dispatch LoadUserPreferencesSuccess', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const propertyClientService = TestBed.inject<HangersPropertiesClientService>(HangersPropertiesClientService);
    const expectedValue = { a: 'a' };

    spyOn(propertyClientService, 'getProperties').and.returnValue(of(expectedValue));

    // Act
    actions = hot('-a', { a: prepareActions.LoadUserPreferences() });

    // Assert
    effects.loadUserPreferences.subscribe((userPreferences) => {
      expect(userPreferences).toBeObservable(
        hot('-a', {
          a: prepareActions.LoadUserPreferencesSuccess({ distributionProperties: expectedValue }),
        })
      );
    });

    // Trigger the observable
    getTestScheduler().flush();
  });

  it('LoadUserPreferences should catch error', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const propertyClientService = TestBed.inject<HangersPropertiesClientService>(HangersPropertiesClientService);
    spyOn(propertyClientService, 'getProperties').and.returnValue(cold('#', {}, 'error'));

    // Act
    actions = hot('-a', { a: prepareActions.LoadUserPreferences() });

    // Assert
    effects.loadUserPreferences.subscribe((result) =>
    {
      expect(result).toBeObservable(
        hot('-a', {
          a: prepareActions.LoadUserPreferencesFailure(),
      }));
    });

    // Trigger the observable
    getTestScheduler().flush();
  });

  it('LoadUserPreferencesFailure should log error and dispatch PrepareDistributionIgnore', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    spyOn(console, 'error'); //todo efenech

    // Act
    actions = hot('-a', { a: prepareActions.LoadUserPreferencesFailure() });

    // Assert
    effects.loadUserPreferencesFailure.subscribe((status) => {
      expect(status).toBeObservable(
        hot('-a', {
          a: prepareActions.PrepareDistributionIgnore(),
        })
      );
    });

    // Trigger the observable
    getTestScheduler().flush();
    // TODO
    // expect(console.error).toHaveBeenCalledWith(
    //   'Loading property model failed!'
    // );
  });

  it('PollUploadModelStatus should dispatch PollUploadModelStatusSuccess - Message Handler not available', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const controller = TestBed.inject<ClientController>(ClientController);

    spyOn(controller, 'isAvailable').and.callFake(() => false);

    // Act
    actions = hot('-a', { a: prepareActions.PollUploadModelStatus() });

    // Assert
    effects.pollUploadModelStatus.subscribe((status) => {
      expect(status).toBeObservable(
        hot('-a', {
          a: prepareActions.PollUploadModelStatusSuccess(),
        })
      );
    });

    // Trigger the observable
    getTestScheduler().flush();
  });

  it('PollUploadModelStatus should dispatch PollUploadModelStatusSuccess - Message Handler available and Transfer Status is Succeded', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const controller = TestBed.inject<ClientController>(ClientController);

    spyOn(controller, 'isAvailable').and.callFake(() => true);
    spyOn(controller, 'getTransferStatus').and.returnValue(of({ returnCode: ReturnCodes.Succeeded, status: 'dummy' }));

    // Act
    actions = hot('-a', { a: prepareActions.PollUploadModelStatus() });

    // Assert
    jasmine.clock().tick(500);
    effects.pollUploadModelStatus.subscribe((status) => {
      expect(status).toBeObservable(
        hot('-a', {
          a: prepareActions.PollUploadModelStatusSuccess(),
        })
      );
    });

    // Trigger the observable
    getTestScheduler().flush();
  });

  it('PollUploadModelStatus should dispatch PollUploadModelStatusCancelled - Message Handler available and Transfer Status is Cancelled', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const controller = TestBed.inject<ClientController>(ClientController);

    spyOn(controller, 'isAvailable').and.callFake(() => true);
    spyOn(controller, 'getTransferStatus').and.returnValue(of({ returnCode: ReturnCodes.Canceled, status: 'dummy' }));

    // Act
    actions = hot('-a', { a: prepareActions.PollUploadModelStatus() });

    // Assert
    effects.pollUploadModelStatus.subscribe((status) => {
      expect(status).toBeObservable(
        hot('-a', {
          a: prepareActions.PrepareDistributionIgnore(),
        })
      );
    });

    // Trigger the observable
    getTestScheduler().flush();
  });

  it('PollUploadModelStatus should dispatch PollUploadModelStatus', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const controller = TestBed.inject<ClientController>(ClientController);
    const store = TestBed.inject<Store<HangersState>>(Store);
    const spyDispatch = spyOn(store, 'dispatch');

    spyOn(controller, 'isAvailable').and.callFake(() => true);
    spyOn(controller, 'getTransferStatus').and.returnValue(new Observable<TransferStatus>(() => {returnCode: ReturnCodes.InProgress; status: 'dummy' }));

    // Act
    actions = hot('-a', { a: prepareActions.PollUploadModelStatus() });

    // Assert
    effects.pollUploadModelStatus.subscribe((status) => {
      expect(status).toBeObservable(
        hot('-a', {
          a: prepareActions.PollUploadModelStatusProgress({ status: 'Progress' }),
        })
      );
      jasmine.clock().tick(700);
      expect(spyDispatch).toHaveBeenCalledWith(prepareActions.PollUploadModelStatus())
    });

    // Trigger the observable
    getTestScheduler().flush();
  });

  it('PollUploadModelStatus should dispatch PrepareDistributionFailure - Message Handler available and Transfer Status is Failed', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const controller = TestBed.inject<ClientController>(ClientController);

    spyOn(controller, 'isAvailable').and.callFake(() => true);
    spyOn(controller, 'getTransferStatus').and.returnValue(of({ returnCode: ReturnCodes.Failed, status: 'dummy' }));

    // Act
    actions = hot('-a', { a: prepareActions.PollUploadModelStatus() });

    // Assert
    const issues: Issue[] = [
      {
        id: 'Error! Model uploading failed!',
        issueType: 'Error',
        affectedEntities: [],
      },
    ];

    const issueDefinitions: IssueDefinition[] = [
      {
        definitions: [],
        id: 'Error! Model uploading failed!',
        name: '',
        longName: '',
        description: 'Model uploading failed!',
        tags: [],
      },
    ];

    effects.pollUploadModelStatus.subscribe((status) => {
      expect(status).toBeObservable(
        hot('-a', {
          a: prepareActions.PrepareDistributionFailure({ issues, issueDefinitions }),
        })
      );
    });

    // Trigger the observable
    getTestScheduler().flush();
  });

  it('PrepareDistributionFailure should dispatch PrepareDistributionIgnore', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);

    // Act
    const issues: Issue[] = [
      {
        id: 'Error! Model uploading failed!',
        issueType: 'Error',
        affectedEntities: [],
      },
    ];

    const issueDefinitions: IssueDefinition[] = [
      {
        definitions: [],
        id: 'Error! Model uploading failed!',
        name: '',
        longName: '',
        description: 'Model uploading failed!',
        tags: [],
      },
    ];

    actions = hot('-a', { a: prepareActions.PrepareDistributionFailure({ issues, issueDefinitions }) }); //todo gfo, navigate errors?

    // Assert
    effects.prepareDistributionFailure.subscribe((distributionFailure) => {
      expect(distributionFailure).toBeObservable(
        hot('-a', {
          a: prepareActions.PrepareDistributionIgnore(),
        })
      );
    });

    // Trigger the observable
    getTestScheduler().flush();
  });

  it('PollUploadModelStatusSuccess should dispatch StartDistribution', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const controller = TestBed.inject<ClientController>(ClientController);
    const sessionId = 'dummy-sessionId';
    spyOn(controller, 'getSessionId').and.callFake(() => of(sessionId));

    // Act
    actions = hot('-a', { a: prepareActions.PollUploadModelStatusSuccess() });

    // Assert
    effects.pollUploadModelStatusSuccess.subscribe((status) => {
      expect(status).toBeObservable(
        hot('-a', {
          a: startActions.StartDistribution({ sessionId }),
        })
      );
    });

    // Trigger the observable
    getTestScheduler().flush();
  });

  it('StartPreCheck should dispatch PollCheckStatus and PrepareDistributionIgnore', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const modelCheckService = TestBed.inject<HangersModelChecksService>(HangersModelChecksService);
    const ticket: Ticket = { id: '1', status: 'test', job: 'test-job', propertySet: null };
    const store = TestBed.inject<Store<HangersState>>(Store);
    const spyDispatch = spyOn(store, 'dispatch');
    spyOn(modelCheckService, 'runChecks').and.returnValue(of(ticket));

    // Act
    actions = hot('-a', { a: prepareActions.StartPreCheck() });

    // Assert
    effects.startPreCheck.subscribe((preCheck) => {
      expect(preCheck).toBeObservable(
        hot('-a', {
          a: prepareActions.PrepareDistributionIgnore(),
        })
      );

      expect(spyDispatch).toHaveBeenCalledWith(prepareActions.PollCheckStatus());
    });

    // Trigger the observable
    getTestScheduler().flush();
  });

  it('StartPreCheck should log error and dispatch PrepareDistributionIgnore', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const modelCheckService = TestBed.inject<HangersModelChecksService>(HangersModelChecksService);
    spyOn(modelCheckService, 'runChecks').and.returnValue(throwError({ status: 404 }));
    spyOn(console, 'error');

    // Act
    actions = hot('-a', { a: prepareActions.StartPreCheck() });

    // Assert
    effects.startPreCheck.subscribe((preCheck) => {
      expect(preCheck).toBeObservable(
        hot('-a', {
          a: prepareActions.PrepareDistributionIgnore(),
        }))
    });

    // Trigger the observable
    getTestScheduler().flush();
  });

  it('PollCheckStatus running should dispatch PreapareDistributionIgnore, PollCheckStatus and PollUploadModelStatusProgress', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const store = TestBed.inject<Store<HangersState>>(Store);
    const service = TestBed.inject<HangersUiClientService>(HangersUiClientService);
    const spyDispatch = spyOn(store, 'dispatch');
    spyOn(service, 'getDistributionStatus').and.returnValue(of(''));

    // Act
    actions = hot('-a', { a: prepareActions.PollCheckStatus() });

    // Assert
    effects.pollCheckStatus.subscribe(status => 
      {
        expect(status).toBeObservable(
          hot('-a', { 
            a: prepareActions.PrepareDistributionIgnore() 
          })
        );

        jasmine.clock().tick(550);
        expect(spyDispatch).toHaveBeenCalledWith(prepareActions.PollUploadModelStatusProgress({ status: '' }));
        expect(spyDispatch).toHaveBeenCalledWith(prepareActions.PollCheckStatus());
      }
    );

    // Trigger the observable
    getTestScheduler().flush();
  });

  it('PollCheckStatus failed should dispatch PrepareDistributionFailure ', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const store = TestBed.inject<Store<HangersState>>(Store);
    const service = TestBed.inject<HangersUiClientService>(HangersUiClientService);
    const spyDispatch = spyOn(store, 'dispatch');
    const issues: Issue[] = [
      {
        issueType: 'Error',
        id: 'Error! PreCheck failed',
        affectedEntities: [],
      },
    ];
    const issueDefinitions: IssueDefinition[] = [
      {
        definitions: [],
        id: 'Error! Model uploading failed!',
        name: '',
        longName: '',
        description: '',
        tags: [],
      },
    ];
    
    spyOn(service, 'getDistributionStatus').and.returnValue(of('Failed'));

    // Act
    actions = hot('-a', { a: prepareActions.PollCheckStatus() });

    // Assert
    effects.pollCheckStatus.subscribe((status) => {
      expect(status).toBeObservable(
        hot('-a', {
          a: prepareActions.PrepareDistributionIgnore(),
        })
      );

      expect(spyDispatch).toHaveBeenCalledWith(prepareActions.PrepareDistributionFailure({ issues, issueDefinitions }));
    });

    // Trigger the observable
    getTestScheduler().flush();
  });

  it('PollCheckStatus completed should dispatch RunCheckFinished', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const store = TestBed.inject<Store<HangersState>>(Store);
    const service = TestBed.inject<HangersUiClientService>(HangersUiClientService);
    const spyDispatch = spyOn(store, 'dispatch');
    spyOn(service, 'getDistributionStatus').and.returnValue(of('Succeeded'));

    // Act
    actions = hot('-a', { a: prepareActions.PollCheckStatus() });

    // Assert
    effects.pollCheckStatus.subscribe((status) => {
      expect(status).toBeObservable(
        hot('-a', {
          a: prepareActions.PrepareDistributionIgnore(),
        })
      );

      expect(spyDispatch).toHaveBeenCalledWith(prepareActions.RunCheckFinished());
    });

    // Trigger the observable
    getTestScheduler().flush();
  });

  it('RunCheckFinished failed should dispatch PrepareDistributionFailure with Issue Definition', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const store = TestBed.inject<Store<HangersState>>(Store);
    const modelCheckService = TestBed.inject<HangersModelChecksService>(HangersModelChecksService);
    const clientService = TestBed.inject<HangersUiClientService>(HangersUiClientService);

    const ticket: Ticket = { id: '2', status: 'test', job: 'test-job', propertySet: null };
    const issue: Issue[] = [{ id: '0', affectedEntities: [1], issueType: IssueTypes.Error }];
    const issueDefinition: IssueDefinition[] = [
      {
        definitions: [],
        id: '1',
        name: 'Error',
        longName: 'Error',
        description: 'Error',
        tags: [],
      },
    ];

    const spyDispatch = spyOn(store, 'dispatch');
    spyOn(clientService, 'getTicketFromSession').and.returnValue(of(ticket));
    spyOn(modelCheckService, 'getCheckIssues').and.returnValue(of(issue));
    spyOn(modelCheckService, 'getCheckIssueDefinitions').and.returnValue(of(issueDefinition));

    // Act
    actions = hot('-a', { a: prepareActions.RunCheckFinished() });

    // Assert
    effects.runCheckFinished.subscribe((status) => {
      expect(status).toBeObservable(
        hot('-a', {
          a: prepareActions.PrepareDistributionIgnore(),
        })
      );

      expect(spyDispatch).toHaveBeenCalledWith(
        prepareActions.PrepareDistributionFailure({ issues: issue, issueDefinitions: issueDefinition })
      );
    });

    // Trigger the observable
    getTestScheduler().flush();
  });

  it('RunCheckFinished failed should dispatch PrepareDistributionFailure IssueTypes = Warning', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const store = TestBed.inject<Store<HangersState>>(Store);
    const modelCheckService = TestBed.inject<HangersModelChecksService>(HangersModelChecksService);
    const clientService = TestBed.inject<HangersUiClientService>(HangersUiClientService);

    const ticket: Ticket = { id: '2', status: 'test', job: 'test-job', propertySet: null };
    const issue: Issue[] = [{ id: '0', affectedEntities: [1], issueType: IssueTypes.Warning }];
    const issueDefinition: IssueDefinition[] = [
      {
        definitions: [],
        id: '1',
        name: 'Warning',
        longName: 'Warning',
        description: 'Warning',
        tags: [],
      },
    ];

    const spyDispatch = spyOn(store, 'dispatch');
    spyOn(clientService, 'getTicketFromSession').and.returnValue(of(ticket));
    spyOn(modelCheckService, 'getCheckIssues').and.returnValue(of(issue));
    spyOn(modelCheckService, 'getCheckIssueDefinitions').and.returnValue(of(issueDefinition));

    // Act
    actions = hot('-a', { a: prepareActions.RunCheckFinished() });

    // Assert
    effects.runCheckFinished.subscribe((check) => {
      expect(check).toBeObservable(hot('-a', { a: prepareActions.PrepareDistributionIgnore() }));
      expect(spyDispatch).toHaveBeenCalledWith(prepareActions.CheckFinished());
    });
    
    // Trigger the observable
    getTestScheduler().flush();
  });

  it('RunCheckFinished failed should dispatch PrepareDistributionFailure IssueTypes = Information', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const store = TestBed.inject<Store<HangersState>>(Store);
    const modelCheckService = TestBed.inject<HangersModelChecksService>(HangersModelChecksService);
    const clientService = TestBed.inject<HangersUiClientService>(HangersUiClientService);

    const ticket: Ticket = { id: '2', status: 'test', job: 'test-job', propertySet: null };
    const issue: Issue[] = [{ id: '0', affectedEntities: [1], issueType: IssueTypes.Information }];
    const issueDefinition: IssueDefinition[] = [
      {
        definitions: [],
        id: '1',
        name: 'Information',
        longName: 'Information',
        description: 'Information',
        tags: [],
      },
    ];

    const spyDispatch = spyOn(store, 'dispatch');
    spyOn(clientService, 'getTicketFromSession').and.returnValue(of(ticket));
    spyOn(modelCheckService, 'getCheckIssues').and.returnValue(of(issue));
    spyOn(modelCheckService, 'getCheckIssueDefinitions').and.returnValue(of(issueDefinition));

    // Act
    actions = hot('-a', { a: prepareActions.RunCheckFinished() });

    // Assert
    effects.runCheckFinished.subscribe((status) => {
      expect(status).toBeObservable(
        hot('-a', {
          a: prepareActions.PrepareDistributionIgnore(),
        })
      );

      expect(spyDispatch).toHaveBeenCalledWith(prepareActions.CheckFinished());
    });

    // Trigger the observable
    getTestScheduler().flush();
  });

  it('RunCheckFinished failed should dispatch PrepareDistributionFailure', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const store = TestBed.inject<Store<HangersState>>(Store);
    const modelCheckService = TestBed.inject<HangersModelChecksService>(HangersModelChecksService);
    const clientService = TestBed.inject<HangersUiClientService>(HangersUiClientService);

    const ticket: Ticket = { id: '2', status: 'test', job: 'test-job', propertySet: null };
    const issue: Issue[] = null;
    const issueDefinition: IssueDefinition[] = [
      {
        definitions: [],
        id: '1',
        name: 'Error',
        longName: 'Error',
        description: 'Error',
        tags: [],
      },
    ];

    const spyDispatch = spyOn(store, 'dispatch');
    spyOn(clientService, 'getTicketFromSession').and.returnValue(of(ticket));
    spyOn(modelCheckService, 'getCheckIssues').and.returnValue(of(issue));
    spyOn(modelCheckService, 'getCheckIssueDefinitions').and.returnValue(of(issueDefinition));

    // Act
    actions = hot('-a', { a: prepareActions.RunCheckFinished() });

    // Assert
    effects.runCheckFinished.subscribe((status) => {
      expect(status).toBeObservable(
        hot('-a', {
          a: prepareActions.PrepareDistributionIgnore(),
        })
      );

      expect(spyDispatch).toHaveBeenCalledWith(prepareActions.CheckFinished());
    });

    // Trigger the observable
    getTestScheduler().flush();
  });

  it('RunCheckFinished completed should dispatch CheckFinished', () => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const store = TestBed.inject<Store<HangersState>>(Store);
    const modelCheckService = TestBed.inject<HangersModelChecksService>(HangersModelChecksService);
    const clientService = TestBed.inject<HangersUiClientService>(HangersUiClientService);

    const ticket: Ticket = { id: '3', status: 'test', job: 'test-job', propertySet: null };
    const issue: Issue[] = [{ id: '1', affectedEntities: [1], issueType: IssueTypes.Information }];

    const spyDispatch = spyOn(store, 'dispatch');
    spyOn(clientService, 'getTicketFromSession').and.returnValue(of(ticket));
    spyOn(modelCheckService, 'getCheckIssues').and.returnValue(of(issue));

    // Act
    actions = hot('-a', { a: prepareActions.RunCheckFinished() });

    // Assert
    effects.runCheckFinished.subscribe((checkFinished) => {
      expect(checkFinished).toBeObservable(
        hot('-a', { a: prepareActions.PrepareDistributionIgnore() 
        })
      );
      expect(spyDispatch).toHaveBeenCalledWith(prepareActions.CheckFinished());
    });

    // Trigger the observable
    getTestScheduler().flush();
  });
});
