import { TestBed } from '@angular/core/testing';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationSerializer } from '@hcworkspace/shared/estimating/annotations/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import { AnnotationObjectLoader } from './annotation-object.loader';
import { AnnotationReverter } from './annotation.reverter';

import { FabricAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';

describe('AnnotationReverter', () => {
  let annotationObjectLoader: AnnotationObjectLoader;
  let annotationReverter: AnnotationReverter;
  let annotationSerializer: AnnotationSerializer;

  beforeEach(() => {
    annotationObjectLoader = MockService(AnnotationObjectLoader);
    spyOnAllFunctions(annotationObjectLoader);

    annotationSerializer = MockService(AnnotationSerializer);
    spyOnAllFunctions(annotationSerializer);

    annotationSerializer.serializeObject = jest.fn().mockImplementation((obj) => ({ rawShape: JSON.stringify(obj) }));
    annotationSerializer.groupRawShapes = jest.fn().mockImplementation(
      (rawShapes) =>
        ({
          annotations: [JSON.parse(rawShapes[0])],
        } as Partial<AnnotationGroup>)
    );

    annotationReverter = TestBed.configureTestingModule({
      providers: [
        {
          provide: AnnotationObjectLoader,
          useValue: annotationObjectLoader,
        },
        {
          provide: AnnotationSerializer,
          useValue: annotationSerializer,
        },
      ],
    }).inject(AnnotationReverter);
  });

  it('should revert registered objects', async () => {
    jest.spyOn(annotationReverter, 'clearObjectsToRevert');
    jest.spyOn(annotationObjectLoader, 'load').mockImplementation(() => Promise.resolve([{}, {}] as FabricAnnotation[]));
    let annotationsRevertedCount = 0;
    annotationReverter.annotationsReverted$.subscribe(() => annotationsRevertedCount++);

    const canvas = { id: 'test-canvas-id' };

    const obj1 = { id: 'test-obj-1-id', someProp: 'initialValue', canvas };
    annotationReverter.registerObjectToRevert(obj1);
    const obj2 = { id: 'test-obj-2-id', canvas };
    annotationReverter.registerObjectToRevert(obj2);
    obj1.someProp = 'updatedValue';
    annotationReverter.registerObjectToRevert(obj1);

    const promise = annotationReverter.revert();

    expect(annotationReverter.clearObjectsToRevert).toHaveBeenCalledBefore(jest.spyOn(annotationObjectLoader, 'load'));

    const loadArgs = jest.spyOn(annotationObjectLoader, 'load').mock.lastCall as [AnnotationGroup[]];
    expect(Array.isArray(loadArgs[0])).toBe(true);
    expect(loadArgs[0].length).toBe(2);
    const objToLoad1 = loadArgs[0].map((x) => x.annotations[0]).find((x) => x.id === 'test-obj-1-id');
    expect(objToLoad1).toBeDefined();
    expect(objToLoad1['someProp']).toBe('initialValue');
    const objToLoad2 = loadArgs[0].map((x) => x.annotations[0]).find((x) => x.id === 'test-obj-2-id');
    expect(objToLoad2).toBeDefined();

    expect(annotationsRevertedCount).toBe(0);

    await promise; // resolve load

    expect(annotationsRevertedCount).toBe(1);
  });

  it('should not revert cleared registered objects', async () => {
    annotationObjectLoader.load = jest.fn().mockImplementation(() => Promise.resolve([]));
    let annotationsRevertedCount = 0;
    annotationReverter.annotationsReverted$.subscribe(() => annotationsRevertedCount++);

    const canvas = { id: 'test-canvas-id' };

    const obj1 = { id: 'test-obj-1-id', someProp: 'initialValue', canvas };
    annotationReverter.registerObjectToRevert(obj1);
    const obj2 = { id: 'test-obj-2-id', canvas };
    annotationReverter.registerObjectToRevert(obj2);

    annotationReverter.clearObjectsToRevert();
    await annotationReverter.revert();

    expect(annotationObjectLoader.load).not.toHaveBeenCalled();
    expect(annotationsRevertedCount).toBe(0);
  });

  it('should only revert uncleared registered objects', async () => {
    annotationObjectLoader.load = jest.fn().mockImplementation(() => Promise.resolve([{}]));
    let annotationsRevertedCount = 0;
    annotationReverter.annotationsReverted$.subscribe(() => annotationsRevertedCount++);

    const canvas = { id: 'test-canvas-id' };

    const obj1 = { id: 'test-obj-1-id', someProp: 'initialValue', canvas };
    annotationReverter.registerObjectToRevert(obj1);

    annotationReverter.clearObjectsToRevert();
    jest.spyOn(annotationReverter, 'clearObjectsToRevert');

    const obj2 = { id: 'test-obj-2-id', canvas };
    annotationReverter.registerObjectToRevert(obj2);

    const promise = annotationReverter.revert();

    expect(annotationReverter.clearObjectsToRevert).toHaveBeenCalledBefore(jest.spyOn(annotationObjectLoader, 'load'));

    const loadArgs = jest.spyOn(annotationObjectLoader, 'load').mock.lastCall;
    expect(Array.isArray(loadArgs[0])).toBe(true);
    expect(loadArgs[0].length).toBe(1);
    const objToLoad2 = loadArgs[0].map((x) => x.annotations[0]).find((x) => x.id === 'test-obj-2-id');
    expect(objToLoad2).toBeDefined();

    expect(annotationsRevertedCount).toBe(0);

    await promise; // resolve load

    expect(annotationsRevertedCount).toBe(1);
  });

  it('revert() should return the (re)loaded objects', async () => {
    const loadedObj1: any = { id: 'loaded1' };
    const loadedObj2: any = { id: 'loaded2' };
    jest.spyOn(annotationReverter, 'clearObjectsToRevert');
    annotationObjectLoader.load = jest.fn().mockImplementation(() => Promise.resolve([loadedObj1, loadedObj2]));

    const canvas = { id: 'test-canvas-id' };

    const obj1 = { id: 'test-obj-1-id', someProp: 'initialValue', canvas };
    annotationReverter.registerObjectToRevert(obj1);
    const obj2 = { id: 'test-obj-2-id', canvas };
    annotationReverter.registerObjectToRevert(obj2);

    const result = await annotationReverter.revert();

    expect(result).toEqual([loadedObj1, loadedObj2]);
  });

  it('should not reload objects to revert if without canvas', async () => {
    jest.spyOn(annotationReverter, 'clearObjectsToRevert');
    let annotationsRevertedCount = 0;
    annotationReverter.annotationsReverted$.subscribe(() => annotationsRevertedCount++);

    const obj1 = { id: 'test-obj-1-id', someProp: 'initialValue' };
    annotationReverter.registerObjectToRevert(obj1);
    const obj2 = { id: 'test-obj-2-id' };
    annotationReverter.registerObjectToRevert(obj2);

    const result = await annotationReverter.revert();

    expect(result).toEqual([]);
    expect(annotationsRevertedCount).toBe(0);
  });

  it('annotationsReverted$ should not emit if no objects loaded', async () => {
    jest.spyOn(annotationReverter, 'clearObjectsToRevert');
    annotationObjectLoader.load = jest.fn().mockImplementation(() => Promise.resolve([]));
    let annotationsRevertedCount = 0;
    annotationReverter.annotationsReverted$.subscribe(() => annotationsRevertedCount++);

    const canvas = { id: 'test-canvas-id' };

    const obj1 = { id: 'test-obj-1-id', someProp: 'initialValue', canvas };
    annotationReverter.registerObjectToRevert(obj1);
    const obj2 = { id: 'test-obj-2-id', canvas };
    annotationReverter.registerObjectToRevert(obj2);

    const result = await annotationReverter.revert();

    expect(result).toEqual([]);
    expect(annotationsRevertedCount).toBe(0);
  });
});
