import { TestBed } from '@angular/core/testing';
import { AnnotationObjectInfo, AnnotationSerializer, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import { MockService } from 'ng-mocks';
import Constants from '../config/constants';
import CallbackHandler from './callback-handler';
import DataSerializer from './data-serializer';

describe('DataSerializer', () => {
  let annotationSerializer: AnnotationSerializer;
  let dataSerializer: DataSerializer;

  beforeEach(() => {
    annotationSerializer = MockService(AnnotationSerializer);
    spyOnAllFunctions(annotationSerializer);

    CallbackHandler.invoke = () => {};
    spyOn(CallbackHandler, 'invoke');

    spyOn(ObjectUtils, 'generateGuid');

    dataSerializer = TestBed.configureTestingModule({
      providers: [
        {
          provide: AnnotationSerializer,
          useValue: annotationSerializer,
        },
      ],
    }).inject(DataSerializer);
  });

  describe('serializeObject', () => {
    beforeEach(() => {
      (annotationSerializer.serializeObject as jasmine.Spy).and.callFake((obj) => ({ id: obj.id, type: obj.type }));
      (ObjectUtils.generateGuid as jasmine.Spy).and.callFake(() => 'test-new-id');
    });

    it('should return serialized object with new id if not already set', () => {
      const obj = { type: 'circle', foo: 'bar' };
      const result = dataSerializer.serializeObject(obj);
      expect(result).toEqual({ id: 'test-new-id', type: 'circle' } as any);
    });

    it('should return serialized object with existing id if already set', () => {
      const obj = { id: 'test-existing-id', type: 'circle', foo: 'bar' };
      const result = dataSerializer.serializeObject(obj);
      expect(result).toEqual({ id: 'test-existing-id', type: 'circle' } as any);
    });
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
