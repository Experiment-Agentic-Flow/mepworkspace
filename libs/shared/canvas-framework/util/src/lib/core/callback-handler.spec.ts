import Constants from '../config/constants';
import CallbackHandler, { CreateWorkspaceCallbackData } from './callback-handler';

describe('CallbackHandler', () => {
  describe('invokeInput', () => {
    it('should invoke with type="input"', () => {
      spyOn(CallbackHandler, 'invoke');
      const data = { da: 'ta' };

      CallbackHandler.invokeInput('testName', data);

      expect(CallbackHandler.invoke).toHaveBeenCalledWith({ type: 'input', name: 'testName', data });
    });
  });

  describe('invokeCreateWorkspaceCallback', () => {
    it('should invoke createWorkspaceCallback', () => {
      spyOn(CallbackHandler, 'invokeInput');
      const data: CreateWorkspaceCallbackData = {
        workspace: { id: 'testWorkspaceId' },
        saveCallback: () => {},
        cancelCallback: () => {},
      };

      CallbackHandler.invokeCreateWorkspaceCallback(data);

      expect(CallbackHandler.invokeInput).toHaveBeenCalledWith(Constants.CALLBACK.createWorkspaceCallback, data);
    });
  });

  describe('invokeCreateForegroundCanvasCallback', () => {
    [true, false].forEach((value) =>
      it(`should invoke invokeCreateForegroundCanvasCallback with ${value}`, () => {
        spyOn(CallbackHandler, 'invoke');

        CallbackHandler.invokeCreateForegroundCanvasCallback(value);

        const expectedArguments = {
          type: 'switchCanvas',
          name: 'foregroundCanvasCallback',
          data: { visibleForegroundCanvas: value },
        };

        expect(CallbackHandler.invoke).toHaveBeenCalledWith(expectedArguments);
      })
    );
  });
});
