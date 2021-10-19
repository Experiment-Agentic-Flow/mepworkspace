import Constants from '../config/constants';
import CallbackHandler from './callback-handler';
import DataSerializer from './data-serializer';

describe('DataSerializer', () => {
  beforeEach(() => {
    CallbackHandler.invoke = () => {};
    spyOnAllFunctions(CallbackHandler);
  });

  describe('saveObjects', () => {
    it('should set default options', () => {
      DataSerializer.saveObjects([{}], {});

      expect(CallbackHandler.invoke).toHaveBeenCalled();
      const callbackArgs = (CallbackHandler.invoke as jasmine.Spy).calls.mostRecent().args[0];
      expect(callbackArgs.name).toBe(Constants.CALLBACK.saveAnnotationsCallBack);
      expect(callbackArgs.data).toBeDefined();
      expect(callbackArgs.data.options).toBeDefined();
      expect(callbackArgs.data.options.isNew).toBe(false);
      expect(callbackArgs.data.options.unCount).toBe(false);
      expect(callbackArgs.data.options.notify).toBe(false);
      expect(callbackArgs.data.options.context).toBe(null);
      expect(callbackArgs.data.options.recalcOrdinal).toBe(false);
      expect(callbackArgs.data.options.runEnded).toBe(false);
    });

    it('should set default values for unspecified options', () => {
      DataSerializer.saveObjects([{}], { notify: true });

      expect(CallbackHandler.invoke).toHaveBeenCalled();
      const callbackArgs = (CallbackHandler.invoke as jasmine.Spy).calls.mostRecent().args[0];
      expect(callbackArgs.name).toBe(Constants.CALLBACK.saveAnnotationsCallBack);
      expect(callbackArgs.data).toBeDefined();
      expect(callbackArgs.data.options).toBeDefined();
      expect(callbackArgs.data.options.isNew).toBe(false);
      expect(callbackArgs.data.options.unCount).toBe(false);
      expect(callbackArgs.data.options.notify).toBe(true);
      expect(callbackArgs.data.options.context).toBe(null);
      expect(callbackArgs.data.options.recalcOrdinal).toBe(false);
      expect(callbackArgs.data.options.runEnded).toBe(false);
    });
  });
});
