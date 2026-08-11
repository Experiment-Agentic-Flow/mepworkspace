import { FABUI_SANDBOX_FLAG } from './sandbox-flag.constants';

describe('FABUI_SANDBOX_FLAG', () => {
  it('is the single source of truth for the sandbox feature-flag key', () => {
    expect(FABUI_SANDBOX_FLAG).toBe('FABUI_Sandbox');
  });
});
