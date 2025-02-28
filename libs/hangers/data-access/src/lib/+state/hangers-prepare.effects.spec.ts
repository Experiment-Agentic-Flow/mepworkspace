/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { hot, cold } from 'jest-marbles';
import { fakeAsync, flush, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';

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
    jest.clearAllTimers();
    jest.useFakeTimers({ legacyFakeTimers: true });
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
    jest.clearAllTimers();
  });

  it('LoadUserPreferences should dispatch LoadUserPreferencesSuccess', fakeAsync((
  ) => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const propertyClientService = TestBed.inject<HangersPropertiesClientService>(HangersPropertiesClientService);
    const expectedValue = { a: 'a' };

    jest.spyOn(propertyClientService, 'getProperties').mockReturnValue(of(expectedValue));

    // Act
    actions = hot('-a', { a: prepareActions.LoadUserPreferences() });

    expect(effects.loadUserPreferences).toBeObservable(
      hot('-a', {
        a: prepareActions.LoadUserPreferencesSuccess({ distributionProperties: expectedValue }),
      })
    );

    // Trigger the observable
    flush();
  }));

  it('LoadUserPreferences should catch error', fakeAsync(() => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const propertyClientService = TestBed.inject<HangersPropertiesClientService>(HangersPropertiesClientService);
    jest.spyOn(propertyClientService, 'getProperties').mockReturnValue(cold('#', {}, 'error'));

    // Act
    actions = hot('-a', { a: prepareActions.LoadUserPreferences() });

    // Assert
    expect(effects.loadUserPreferences).toBeObservable(
      hot('-a', {
        a: prepareActions.LoadUserPreferencesFailure(),
      })
    );

    // Trigger the observable
    flush();
  }));

  it('LoadUserPreferencesFailure should log error and dispatch PrepareDistributionIgnore', fakeAsync(() => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    jest.spyOn(console, 'error'); //todo efenech

    // Act
    actions = hot('-a', { a: prepareActions.LoadUserPreferencesFailure() });

    // Assert
    expect(effects.loadUserPreferencesFailure).toBeObservable(
      hot('-a', {
        a: prepareActions.PrepareDistributionIgnore(),
      })
    );

    // Trigger the observable
    flush();
    // TODO
    // expect(console.error).toHaveBeenCalledWith(
    //   'Loading property model failed!'
    // );
  }));

  it('PollUploadModelStatus should dispatch PollUploadModelStatusSuccess - Message Handler not available', fakeAsync(() => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const controller = TestBed.inject<ClientController>(ClientController);

    jest.spyOn(controller, 'isAvailable').mockImplementation(() => false);

    // Act
    actions = hot('-a', { a: prepareActions.PollUploadModelStatus() });

    // Assert
    expect(effects.pollUploadModelStatus).toBeObservable(
      hot('-a', {
        a: prepareActions.PollUploadModelStatusSuccess(),
      })
    );
    

    // Trigger the observable
    flush();
  }));

  it.only('PollUploadModelStatus should dispatch PollUploadModelStatusSuccess - Message Handler available and Transfer Status is Succeded', fakeAsync(() => {
    // Arrange
    const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
    const controller = TestBed.inject<ClientController>(ClientController);

    jest.spyOn(controller, 'isAvailable').mockImplementation(() => true);
    jest.spyOn(controller, 'getTransferStatus').mockReturnValue(of({ returnCode: ReturnCodes.Succeeded, status: 'dummy' }));

    // Act
    actions = hot('-a', { a: prepareActions.PollUploadModelStatus() });

    // Assert
    jest.advanceTimersByTime(500);
    expect(effects.pollUploadModelStatus).toBeObservable(
      hot('-a', {
        a: prepareActions.PollUploadModelStatusSuccess(),
      })
    );

    // Trigger the observable
    flush();
  }));

  // it('PollUploadModelStatus should dispatch PollUploadModelStatusCancelled - Message Handler available and Transfer Status is Cancelled', () => {
  //   // Arrange
  //   const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
  //   const controller = TestBed.inject<ClientController>(ClientController);

  //   jest.spyOn(controller, 'isAvailable').mockImplementation(() => true);
  //   jest.spyOn(controller, 'getTransferStatus').mockReturnValue(of({ returnCode: ReturnCodes.Canceled, status: 'dummy' }));

  //   // Act
  //   actions = hot('-a', { a: prepareActions.PollUploadModelStatus() });

  //   // Assert
  //   effects.pollUploadModelStatus.subscribe((status) => {
  //     expect(status).toBeObservable(
  //       hot('-a', {
  //         a: prepareActions.PrepareDistributionIgnore(),
  //       })
  //     );
  //   });

  //   // Trigger the observable
  //   getTestScheduler().flush();
  // });

  // it('PollUploadModelStatus should dispatch PollUploadModelStatus', () => {
  //   // Arrange
  //   const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
  //   const controller = TestBed.inject<ClientController>(ClientController);
  //   const store = TestBed.inject<Store<HangersState>>(Store);
  //   const spyDispatch = jest.spyOn(store, 'dispatch');

  //   jest.spyOn(controller, 'isAvailable').mockImplementation(() => true);
  //   jest.spyOn(controller, 'getTransferStatus').mockReturnValue(new Observable<TransferStatus>(() => {returnCode: ReturnCodes.InProgress; status: 'dummy' }));

  //   // Act
  //   actions = hot('-a', { a: prepareActions.PollUploadModelStatus() });

  //   // Assert
  //   effects.pollUploadModelStatus.subscribe((status) => {
  //     expect(status).toBeObservable(
  //       hot('-a', {
  //         a: prepareActions.PollUploadModelStatusProgress({ status: 'Progress' }),
  //       })
  //     );
  //     jest.advanceTimersByTime(700);
  //     expect(spyDispatch).toHaveBeenCalledWith(prepareActions.PollUploadModelStatus())
  //   });

  //   // Trigger the observable
  //   getTestScheduler().flush();
  // });

  // it('PollUploadModelStatus should dispatch PrepareDistributionFailure - Message Handler available and Transfer Status is Failed', () => {
  //   // Arrange
  //   const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
  //   const controller = TestBed.inject<ClientController>(ClientController);

  //   jest.spyOn(controller, 'isAvailable').mockImplementation(() => true);
  //   jest.spyOn(controller, 'getTransferStatus').mockReturnValue(of({ returnCode: ReturnCodes.Failed, status: 'dummy' }));

  //   // Act
  //   actions = hot('-a', { a: prepareActions.PollUploadModelStatus() });

  //   // Assert
  //   const issues: Issue[] = [
  //     {
  //       id: 'Error! Model uploading failed!',
  //       issueType: 'Error',
  //       affectedEntities: [],
  //     },
  //   ];

  //   const issueDefinitions: IssueDefinition[] = [
  //     {
  //       definitions: [],
  //       id: 'Error! Model uploading failed!',
  //       name: '',
  //       longName: '',
  //       description: 'Model uploading failed!',
  //       tags: [],
  //     },
  //   ];

  //   effects.pollUploadModelStatus.subscribe((status) => {
  //     expect(status).toBeObservable(
  //       hot('-a', {
  //         a: prepareActions.PrepareDistributionFailure({ issues, issueDefinitions }),
  //       })
  //     );
  //   });

  //   // Trigger the observable
  //   getTestScheduler().flush();
  // });

  // it('PrepareDistributionFailure should dispatch PrepareDistributionIgnore', () => {
  //   // Arrange
  //   const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);

  //   // Act
  //   const issues: Issue[] = [
  //     {
  //       id: 'Error! Model uploading failed!',
  //       issueType: 'Error',
  //       affectedEntities: [],
  //     },
  //   ];

  //   const issueDefinitions: IssueDefinition[] = [
  //     {
  //       definitions: [],
  //       id: 'Error! Model uploading failed!',
  //       name: '',
  //       longName: '',
  //       description: 'Model uploading failed!',
  //       tags: [],
  //     },
  //   ];

  //   actions = hot('-a', { a: prepareActions.PrepareDistributionFailure({ issues, issueDefinitions }) }); //todo gfo, navigate errors?

  //   // Assert
  //   effects.prepareDistributionFailure.subscribe((distributionFailure) => {
  //     expect(distributionFailure).toBeObservable(
  //       hot('-a', {
  //         a: prepareActions.PrepareDistributionIgnore(),
  //       })
  //     );
  //   });

  //   // Trigger the observable
  //   getTestScheduler().flush();
  // });

  // it('PollUploadModelStatusSuccess should dispatch StartDistribution', () => {
  //   // Arrange
  //   const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
  //   const controller = TestBed.inject<ClientController>(ClientController);
  //   const sessionId = 'dummy-sessionId';
  //   jest.spyOn(controller, 'getSessionId').mockImplementation(() => of(sessionId));

  //   // Act
  //   actions = hot('-a', { a: prepareActions.PollUploadModelStatusSuccess() });

  //   // Assert
  //   effects.pollUploadModelStatusSuccess.subscribe((status) => {
  //     expect(status).toBeObservable(
  //       hot('-a', {
  //         a: startActions.StartDistribution({ sessionId }),
  //       })
  //     );
  //   });

  //   // Trigger the observable
  //   getTestScheduler().flush();
  // });

  // it('StartPreCheck should dispatch PollCheckStatus and PrepareDistributionIgnore', () => {
  //   // Arrange
  //   const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
  //   const modelCheckService = TestBed.inject<HangersModelChecksService>(HangersModelChecksService);
  //   const ticket: Ticket = { id: '1', status: 'test', job: 'test-job', propertySet: null };
  //   const store = TestBed.inject<Store<HangersState>>(Store);
  //   const spyDispatch = jest.spyOn(store, 'dispatch');
  //   jest.spyOn(modelCheckService, 'runChecks').mockReturnValue(of(ticket));

  //   // Act
  //   actions = hot('-a', { a: prepareActions.StartPreCheck() });

  //   // Assert
  //   effects.startPreCheck.subscribe((preCheck) => {
  //     expect(preCheck).toBeObservable(
  //       hot('-a', {
  //         a: prepareActions.PrepareDistributionIgnore(),
  //       })
  //     );

  //     expect(spyDispatch).toHaveBeenCalledWith(prepareActions.PollCheckStatus());
  //   });

  //   // Trigger the observable
  //   getTestScheduler().flush();
  // });

  // it('StartPreCheck should log error and dispatch PrepareDistributionIgnore', () => {
  //   // Arrange
  //   const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
  //   const modelCheckService = TestBed.inject<HangersModelChecksService>(HangersModelChecksService);
  //   jest.spyOn(modelCheckService, 'runChecks').mockReturnValue(throwError({ status: 404 }));
  //   jest.spyOn(console, 'error');

  //   // Act
  //   actions = hot('-a', { a: prepareActions.StartPreCheck() });

  //   // Assert
  //   effects.startPreCheck.subscribe((preCheck) => {
  //     expect(preCheck).toBeObservable(
  //       hot('-a', {
  //         a: prepareActions.PrepareDistributionIgnore(),
  //       }))
  //   });

  //   // Trigger the observable
  //   getTestScheduler().flush();
  // });

  // it('PollCheckStatus running should dispatch PreapareDistributionIgnore, PollCheckStatus and PollUploadModelStatusProgress', () => {
  //   // Arrange
  //   const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
  //   const store = TestBed.inject<Store<HangersState>>(Store);
  //   const service = TestBed.inject<HangersUiClientService>(HangersUiClientService);
  //   const spyDispatch = jest.spyOn(store, 'dispatch');
  //   jest.spyOn(service, 'getDistributionStatus').mockReturnValue(of(''));

  //   // Act
  //   actions = hot('-a', { a: prepareActions.PollCheckStatus() });

  //   // Assert
  //   effects.pollCheckStatus.subscribe(status => 
  //     {
  //       expect(status).toBeObservable(
  //         hot('-a', { 
  //           a: prepareActions.PrepareDistributionIgnore() 
  //         })
  //       );

  //       jest.advanceTimersByTime(550);
  //       expect(spyDispatch).toHaveBeenCalledWith(prepareActions.PollUploadModelStatusProgress({ status: '' }));
  //       expect(spyDispatch).toHaveBeenCalledWith(prepareActions.PollCheckStatus());
  //     }
  //   );

  //   // Trigger the observable
  //   getTestScheduler().flush();
  // });

  // it('PollCheckStatus failed should dispatch PrepareDistributionFailure ', () => {
  //   // Arrange
  //   const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
  //   const store = TestBed.inject<Store<HangersState>>(Store);
  //   const service = TestBed.inject<HangersUiClientService>(HangersUiClientService);
  //   const spyDispatch = jest.spyOn(store, 'dispatch');
  //   const issues: Issue[] = [
  //     {
  //       issueType: 'Error',
  //       id: 'Error! PreCheck failed',
  //       affectedEntities: [],
  //     },
  //   ];
  //   const issueDefinitions: IssueDefinition[] = [
  //     {
  //       definitions: [],
  //       id: 'Error! Model uploading failed!',
  //       name: '',
  //       longName: '',
  //       description: '',
  //       tags: [],
  //     },
  //   ];
    
  //   jest.spyOn(service, 'getDistributionStatus').mockReturnValue(of('Failed'));

  //   // Act
  //   actions = hot('-a', { a: prepareActions.PollCheckStatus() });

  //   // Assert
  //   effects.pollCheckStatus.subscribe((status) => {
  //     expect(status).toBeObservable(
  //       hot('-a', {
  //         a: prepareActions.PrepareDistributionIgnore(),
  //       })
  //     );

  //     expect(spyDispatch).toHaveBeenCalledWith(prepareActions.PrepareDistributionFailure({ issues, issueDefinitions }));
  //   });

  //   // Trigger the observable
  //   getTestScheduler().flush();
  // });

  // it('PollCheckStatus completed should dispatch RunCheckFinished', () => {
  //   // Arrange
  //   const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
  //   const store = TestBed.inject<Store<HangersState>>(Store);
  //   const service = TestBed.inject<HangersUiClientService>(HangersUiClientService);
  //   const spyDispatch = jest.spyOn(store, 'dispatch');
  //   jest.spyOn(service, 'getDistributionStatus').mockReturnValue(of('Succeeded'));

  //   // Act
  //   actions = hot('-a', { a: prepareActions.PollCheckStatus() });

  //   // Assert
  //   effects.pollCheckStatus.subscribe((status) => {
  //     expect(status).toBeObservable(
  //       hot('-a', {
  //         a: prepareActions.PrepareDistributionIgnore(),
  //       })
  //     );

  //     expect(spyDispatch).toHaveBeenCalledWith(prepareActions.RunCheckFinished());
  //   });

  //   // Trigger the observable
  //   getTestScheduler().flush();
  // });

  // it('RunCheckFinished failed should dispatch PrepareDistributionFailure with Issue Definition', () => {
  //   // Arrange
  //   const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
  //   const store = TestBed.inject<Store<HangersState>>(Store);
  //   const modelCheckService = TestBed.inject<HangersModelChecksService>(HangersModelChecksService);
  //   const clientService = TestBed.inject<HangersUiClientService>(HangersUiClientService);

  //   const ticket: Ticket = { id: '2', status: 'test', job: 'test-job', propertySet: null };
  //   const issue: Issue[] = [{ id: '0', affectedEntities: [1], issueType: IssueTypes.Error }];
  //   const issueDefinition: IssueDefinition[] = [
  //     {
  //       definitions: [],
  //       id: '1',
  //       name: 'Error',
  //       longName: 'Error',
  //       description: 'Error',
  //       tags: [],
  //     },
  //   ];

  //   const spyDispatch = jest.spyOn(store, 'dispatch');
  //   jest.spyOn(clientService, 'getTicketFromSession').mockReturnValue(of(ticket));
  //   jest.spyOn(modelCheckService, 'getCheckIssues').mockReturnValue(of(issue));
  //   jest.spyOn(modelCheckService, 'getCheckIssueDefinitions').mockReturnValue(of(issueDefinition));

  //   // Act
  //   actions = hot('-a', { a: prepareActions.RunCheckFinished() });

  //   // Assert
  //   effects.runCheckFinished.subscribe((status) => {
  //     expect(status).toBeObservable(
  //       hot('-a', {
  //         a: prepareActions.PrepareDistributionIgnore(),
  //       })
  //     );

  //     expect(spyDispatch).toHaveBeenCalledWith(
  //       prepareActions.PrepareDistributionFailure({ issues: issue, issueDefinitions: issueDefinition })
  //     );
  //   });

  //   // Trigger the observable
  //   getTestScheduler().flush();
  // });

  // it('RunCheckFinished failed should dispatch PrepareDistributionFailure IssueTypes = Warning', () => {
  //   // Arrange
  //   const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
  //   const store = TestBed.inject<Store<HangersState>>(Store);
  //   const modelCheckService = TestBed.inject<HangersModelChecksService>(HangersModelChecksService);
  //   const clientService = TestBed.inject<HangersUiClientService>(HangersUiClientService);

  //   const ticket: Ticket = { id: '2', status: 'test', job: 'test-job', propertySet: null };
  //   const issue: Issue[] = [{ id: '0', affectedEntities: [1], issueType: IssueTypes.Warning }];
  //   const issueDefinition: IssueDefinition[] = [
  //     {
  //       definitions: [],
  //       id: '1',
  //       name: 'Warning',
  //       longName: 'Warning',
  //       description: 'Warning',
  //       tags: [],
  //     },
  //   ];

  //   const spyDispatch = jest.spyOn(store, 'dispatch');
  //   jest.spyOn(clientService, 'getTicketFromSession').mockReturnValue(of(ticket));
  //   jest.spyOn(modelCheckService, 'getCheckIssues').mockReturnValue(of(issue));
  //   jest.spyOn(modelCheckService, 'getCheckIssueDefinitions').mockReturnValue(of(issueDefinition));

  //   // Act
  //   actions = hot('-a', { a: prepareActions.RunCheckFinished() });

  //   // Assert
  //   effects.runCheckFinished.subscribe((check) => {
  //     expect(check).toBeObservable(hot('-a', { a: prepareActions.PrepareDistributionIgnore() }));
  //     expect(spyDispatch).toHaveBeenCalledWith(prepareActions.CheckFinished());
  //   });
    
  //   // Trigger the observable
  //   getTestScheduler().flush();
  // });

  // it('RunCheckFinished failed should dispatch PrepareDistributionFailure IssueTypes = Information', () => {
  //   // Arrange
  //   const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
  //   const store = TestBed.inject<Store<HangersState>>(Store);
  //   const modelCheckService = TestBed.inject<HangersModelChecksService>(HangersModelChecksService);
  //   const clientService = TestBed.inject<HangersUiClientService>(HangersUiClientService);

  //   const ticket: Ticket = { id: '2', status: 'test', job: 'test-job', propertySet: null };
  //   const issue: Issue[] = [{ id: '0', affectedEntities: [1], issueType: IssueTypes.Information }];
  //   const issueDefinition: IssueDefinition[] = [
  //     {
  //       definitions: [],
  //       id: '1',
  //       name: 'Information',
  //       longName: 'Information',
  //       description: 'Information',
  //       tags: [],
  //     },
  //   ];

  //   const spyDispatch = jest.spyOn(store, 'dispatch');
  //   jest.spyOn(clientService, 'getTicketFromSession').mockReturnValue(of(ticket));
  //   jest.spyOn(modelCheckService, 'getCheckIssues').mockReturnValue(of(issue));
  //   jest.spyOn(modelCheckService, 'getCheckIssueDefinitions').mockReturnValue(of(issueDefinition));

  //   // Act
  //   actions = hot('-a', { a: prepareActions.RunCheckFinished() });

  //   // Assert
  //   effects.runCheckFinished.subscribe((status) => {
  //     expect(status).toBeObservable(
  //       hot('-a', {
  //         a: prepareActions.PrepareDistributionIgnore(),
  //       })
  //     );

  //     expect(spyDispatch).toHaveBeenCalledWith(prepareActions.CheckFinished());
  //   });

  //   // Trigger the observable
  //   getTestScheduler().flush();
  // });

  // it('RunCheckFinished failed should dispatch PrepareDistributionFailure', () => {
  //   // Arrange
  //   const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
  //   const store = TestBed.inject<Store<HangersState>>(Store);
  //   const modelCheckService = TestBed.inject<HangersModelChecksService>(HangersModelChecksService);
  //   const clientService = TestBed.inject<HangersUiClientService>(HangersUiClientService);

  //   const ticket: Ticket = { id: '2', status: 'test', job: 'test-job', propertySet: null };
  //   const issue: Issue[] = null;
  //   const issueDefinition: IssueDefinition[] = [
  //     {
  //       definitions: [],
  //       id: '1',
  //       name: 'Error',
  //       longName: 'Error',
  //       description: 'Error',
  //       tags: [],
  //     },
  //   ];

  //   const spyDispatch = jest.spyOn(store, 'dispatch');
  //   jest.spyOn(clientService, 'getTicketFromSession').mockReturnValue(of(ticket));
  //   jest.spyOn(modelCheckService, 'getCheckIssues').mockReturnValue(of(issue));
  //   jest.spyOn(modelCheckService, 'getCheckIssueDefinitions').mockReturnValue(of(issueDefinition));

  //   // Act
  //   actions = hot('-a', { a: prepareActions.RunCheckFinished() });

  //   // Assert
  //   effects.runCheckFinished.subscribe((status) => {
  //     expect(status).toBeObservable(
  //       hot('-a', {
  //         a: prepareActions.PrepareDistributionIgnore(),
  //       })
  //     );

  //     expect(spyDispatch).toHaveBeenCalledWith(prepareActions.CheckFinished());
  //   });

  //   // Trigger the observable
  //   getTestScheduler().flush();
  // });

  // it('RunCheckFinished completed should dispatch CheckFinished', () => {
  //   // Arrange
  //   const effects = TestBed.inject<HangersPrepareEffects>(HangersPrepareEffects);
  //   const store = TestBed.inject<Store<HangersState>>(Store);
  //   const modelCheckService = TestBed.inject<HangersModelChecksService>(HangersModelChecksService);
  //   const clientService = TestBed.inject<HangersUiClientService>(HangersUiClientService);

  //   const ticket: Ticket = { id: '3', status: 'test', job: 'test-job', propertySet: null };
  //   const issue: Issue[] = [{ id: '1', affectedEntities: [1], issueType: IssueTypes.Information }];

  //   const spyDispatch = jest.spyOn(store, 'dispatch');
  //   jest.spyOn(clientService, 'getTicketFromSession').mockReturnValue(of(ticket));
  //   jest.spyOn(modelCheckService, 'getCheckIssues').mockReturnValue(of(issue));

  //   // Act
  //   actions = hot('-a', { a: prepareActions.RunCheckFinished() });

  //   // Assert
  //   effects.runCheckFinished.subscribe((checkFinished) => {
  //     expect(checkFinished).toBeObservable(
  //       hot('-a', { a: prepareActions.PrepareDistributionIgnore() 
  //       })
  //     );
  //     expect(spyDispatch).toHaveBeenCalledWith(prepareActions.CheckFinished());
  //   });

  //   // Trigger the observable
  //   getTestScheduler().flush();
  // });
});
