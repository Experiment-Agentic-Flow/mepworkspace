import { TestBed } from '@angular/core/testing';
import { AnnotationObjectInfo } from '@hcworkspace/shared/annotations/util';
import { MockService } from 'ng-mocks';
import Constants from '../config/constants';
import CallbackHandler from './callback-handler';
import DataSerializer from './data-serializer';

describe('DataSerializer', () => {
  let annotationObjectInfo: AnnotationObjectInfo;
  let dataSerializer: DataSerializer;

  beforeEach(() => {
    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    (annotationObjectInfo.getAbsoluteCoords as jasmine.Spy).and.callFake((obj) => ({ left: obj.left, top: obj.top }));

    spyOn(CallbackHandler, 'invoke');

    dataSerializer = TestBed.configureTestingModule({
      providers: [
        {
          provide: AnnotationObjectInfo,
          useValue: annotationObjectInfo,
        },
      ],
    }).inject(DataSerializer);
  });

  describe('saveObjects', () => {
    it('should set default options', () => {
      dataSerializer.saveObjects([{}], {});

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
      dataSerializer.saveObjects([{}], { notify: true });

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
