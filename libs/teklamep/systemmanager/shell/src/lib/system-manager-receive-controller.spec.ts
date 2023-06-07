import { SystemManagerReceiveController } from './system-manager-receive-controller';

describe('SystemManagerReceiveController', () => {
  let receiveController: SystemManagerReceiveController;
  let testFunction: jasmine.Spy<() => {}>;
  beforeEach(() => {
    testFunction = jasmine.createSpy('initFunction', () => {});
    receiveController = new SystemManagerReceiveController(testFunction);
  });

  it('should call the test function', () => {
    receiveController.initialize({
      accessToken: '',
      consent: '',
      featureFlags: undefined,
      content: '',
      preselectedDiscipline: '',
    });

    expect(testFunction).toHaveBeenCalledTimes(1);
  });
});
