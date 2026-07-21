import * as SxuiLoginOrchestrationActions from './login-orchestration.actions';

describe('Login Orchestration Actions', () => {
  it('should return initializeCustomerIdSuccess action', () => {
    expect(SxuiLoginOrchestrationActions.initializeCustomerIdSuccess.type).toBe(
      '[Login Orchestration] Initialize Customer Id Success'
    );
  });

  it('should return initializeCustomerIdFailure action', () => {
    expect(SxuiLoginOrchestrationActions.initializeCustomerIdFailure.type).toBe(
      '[Login Orchestration] Initialize Customer Id Failure'
    );
  });
});
