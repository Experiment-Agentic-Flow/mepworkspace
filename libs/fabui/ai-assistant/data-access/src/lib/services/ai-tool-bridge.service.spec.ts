import { TestBed } from '@angular/core/testing';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { BehaviorSubject } from 'rxjs';
import { AiToolBridgeService } from './ai-tool-bridge.service';
import { AiToolsService } from './ai-tools.service';

describe('AiToolBridgeService', () => {
  let sessionToken$: BehaviorSubject<any>;
  let customer$: BehaviorSubject<any>;
  let mepAuthenticateFacade: { sessionToken$: any };
  let customerFacade: { customer$: any; loadCustomersToSelect: jest.Mock };
  let aiToolsService: { getRunTimeTools: jest.Mock };

  const createSubject = (): AiToolBridgeService => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        AiToolBridgeService,
        { provide: MepAuthenticateFacade, useValue: mepAuthenticateFacade },
        { provide: CustomerFacade, useValue: customerFacade },
        { provide: AiToolsService, useValue: aiToolsService },
      ],
    });

    return TestBed.inject(AiToolBridgeService);
  };

  beforeEach(() => {
    jest.resetAllMocks();

    sessionToken$ = new BehaviorSubject<any>(null);
    customer$ = new BehaviorSubject<any>(null);

    mepAuthenticateFacade = {
      sessionToken$: sessionToken$.asObservable(),
    };
    customerFacade = {
      customer$: customer$.asObservable(),
      loadCustomersToSelect: jest.fn(),
    };
    aiToolsService = {
      getRunTimeTools: jest.fn().mockReturnValue({
        navigate_to_projects: { definition: { name: 'navigate_to_projects' }, callback: jest.fn() },
      }),
    };
  });

  it('should resolve an empty access token when no session token has been emitted', async () => {
    const subject = createSubject();

    await expect(subject.getAccessToken()).resolves.toBe('');
  });

  it('should update access token when sessionToken$ emits a token', async () => {
    const subject = createSubject();

    sessionToken$.next({ accessToken: 'token-abc' });

    await expect(subject.getAccessToken()).resolves.toBe('token-abc');
  });

  it('should clear access token when sessionToken$ emits null accessToken', async () => {
    const subject = createSubject();

    sessionToken$.next({ accessToken: 'token-abc' });
    sessionToken$.next({ accessToken: null });

    await expect(subject.getAccessToken()).resolves.toBe('');
  });

  it('should load customers once when token is present and customer id is empty', () => {
    createSubject();

    sessionToken$.next({ accessToken: 'token-abc' });
    sessionToken$.next({ accessToken: 'token-abc' });

    expect(customerFacade.loadCustomersToSelect).toHaveBeenCalledTimes(1);
  });

  it('should not load customers when token is empty', () => {
    createSubject();

    sessionToken$.next({ accessToken: '' });

    expect(customerFacade.loadCustomersToSelect).not.toHaveBeenCalled();
  });

  it('should not load customers again when customer id is already known', () => {
    createSubject();

    customer$.next({ accountId: 'cust-1' });
    sessionToken$.next({ accessToken: 'token-abc' });

    expect(customerFacade.loadCustomersToSelect).not.toHaveBeenCalled();
  });

  it('should reset customerInitRequested when customer id becomes available', () => {
    createSubject();

    sessionToken$.next({ accessToken: 'token-abc' });
    expect(customerFacade.loadCustomersToSelect).toHaveBeenCalledTimes(1);

    customer$.next({ accountId: 'cust-1' });
    customer$.next(null);
    sessionToken$.next({ accessToken: 'token-def' });

    expect(customerFacade.loadCustomersToSelect).toHaveBeenCalledTimes(2);
  });

  it('should include customerId in run context when customer emits an accountId', () => {
    const subject = createSubject();

    customer$.next({ accountId: 'cust-42' });

    expect(subject.buildRunContext()).toEqual({
      context: [{ description: 'customerId', value: 'cust-42' }],
    });
  });

  it('should use empty customerId in run context when customer has no accountId', () => {
    const subject = createSubject();

    customer$.next({});

    expect(subject.buildRunContext()).toEqual({
      context: [{ description: 'customerId', value: '' }],
    });
  });

  it('should build local tools from AiToolsService when buildLocalTools is called', () => {
    const subject = createSubject();

    const tools = subject.buildLocalTools();

    expect(aiToolsService.getRunTimeTools).toHaveBeenCalled();
    expect(tools).toEqual({
      runTime: {
        navigate_to_projects: expect.objectContaining({ definition: { name: 'navigate_to_projects' } }),
      },
      global: {},
    });
  });

  it('should build empty tools when buildEmptyTools is called', () => {
    const subject = createSubject();

    expect(subject.buildEmptyTools()).toEqual({
      runTime: {},
      global: {},
    });
  });
});
