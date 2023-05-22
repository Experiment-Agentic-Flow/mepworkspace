import { OpenMode } from '@hcworkspace/teklamep/shared/utils/user-config';
import { ElementSelectorReceiveController } from './element-selector-receive-controller';

describe('ElementSelectorReceiveController', () => {
  let receiveController: ElementSelectorReceiveController;
  let testFunction: jasmine.Spy<() => {}>;
  beforeEach(() => {
    testFunction = jasmine.createSpy('initFunction', () => {});
    receiveController = new ElementSelectorReceiveController(testFunction);
  });

  it('should call the test function', () => {
    receiveController.initialize({
      accessToken: '',
      consent: '',
      featureFlags: undefined,
      isEditMode: true,
      commonProperties: undefined,
      discipline: '',
      openMode: OpenMode.ForFittings,
      shape: '',
      trimbleIdForEdit: '',
    });

    expect(testFunction).toHaveBeenCalledTimes(1);
  });
});
