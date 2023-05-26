import { QuickConnectorReceiveController } from './quick-connector-receive-controller';

describe('QuickConnectorReceiveController', () => {
  let receiveController: QuickConnectorReceiveController;
  let testFunction: jasmine.Spy<() => {}>;
  beforeEach(() => {
    testFunction = jasmine.createSpy('initFunction', () => {});
    receiveController = new QuickConnectorReceiveController(testFunction);
  });

  it('should call the test function', () => {
    receiveController.initialize({
      accessToken: '',
      consent: '',
      featureFlags: undefined,
      dtoNodeJson: [''],
      uiLanguage: '',
    });

    expect(testFunction).toHaveBeenCalledTimes(1);
  });
});
