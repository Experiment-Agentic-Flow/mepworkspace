import { ToastMessageConfig } from './toast-message-config.model';

describe('ToastMessageConfig', () => {
  let model: ToastMessageConfig;

  beforeEach(() => {
    model = new ToastMessageConfig('Test message', 'success');
  });

  it('should create an instance', () => {
    expect(model).toBeTruthy();
  });
});
