import { TestBed } from '@angular/core/testing';
import { AnnotationObjectLoader } from './annotation-object.loader';
import { AnnotationReverter } from './annotation.reverter';
import { MockService } from 'ng-mocks';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationSerializer } from '@hcworkspace/shared/estimating/annotations/util';

describe('AnnotationReverter', () => {
  let annotationObjectLoader: AnnotationObjectLoader;
  let annotationReverter: AnnotationReverter;
  let annotationSerializer: AnnotationSerializer;

  beforeEach(() => {
    annotationObjectLoader = MockService(AnnotationObjectLoader);
    spyOnAllFunctions(annotationObjectLoader);

    annotationSerializer = MockService(AnnotationSerializer);
    spyOnAllFunctions(annotationSerializer);

    (annotationSerializer.serializeObject as jasmine.Spy).and.callFake((obj) => ({ rawShape: JSON.stringify(obj) }));
    (annotationSerializer.groupRawShapes as jasmine.Spy).and.callFake(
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
    spyOn(annotationReverter, 'clearObjectsToRevert');
    (annotationObjectLoader.load as jasmine.Spy).and.callFake(() => Promise.resolve([{}, {}]));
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

    expect(annotationReverter.clearObjectsToRevert).toHaveBeenCalledBefore(annotationObjectLoader.load as jasmine.Spy);

    const loadArgs = (annotationObjectLoader.load as jasmine.Spy).calls.mostRecent().args as [AnnotationGroup[]];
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
    (annotationObjectLoader.load as jasmine.Spy).and.callFake(() => Promise.resolve([]));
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
    (annotationObjectLoader.load as jasmine.Spy).and.callFake(() => Promise.resolve([{}]));
    let annotationsRevertedCount = 0;
    annotationReverter.annotationsReverted$.subscribe(() => annotationsRevertedCount++);

    const canvas = { id: 'test-canvas-id' };

    const obj1 = { id: 'test-obj-1-id', someProp: 'initialValue', canvas };
    annotationReverter.registerObjectToRevert(obj1);

    annotationReverter.clearObjectsToRevert();
    spyOn(annotationReverter, 'clearObjectsToRevert');

    const obj2 = { id: 'test-obj-2-id', canvas };
    annotationReverter.registerObjectToRevert(obj2);

    const promise = annotationReverter.revert();

    expect(annotationReverter.clearObjectsToRevert).toHaveBeenCalledBefore(annotationObjectLoader.load as jasmine.Spy);

    const loadArgs = (annotationObjectLoader.load as jasmine.Spy).calls.mostRecent().args;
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
    spyOn(annotationReverter, 'clearObjectsToRevert');
    (annotationObjectLoader.load as jasmine.Spy).and.callFake(() => Promise.resolve([loadedObj1, loadedObj2]));

    const canvas = { id: 'test-canvas-id' };

    const obj1 = { id: 'test-obj-1-id', someProp: 'initialValue', canvas };
    annotationReverter.registerObjectToRevert(obj1);
    const obj2 = { id: 'test-obj-2-id', canvas };
    annotationReverter.registerObjectToRevert(obj2);

    const result = await annotationReverter.revert();

    expect(result).toEqual([loadedObj1, loadedObj2]);
  });

  it('should not reload objects to revert if without canvas', async () => {
    spyOn(annotationReverter, 'clearObjectsToRevert');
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
    spyOn(annotationReverter, 'clearObjectsToRevert');
    (annotationObjectLoader.load as jasmine.Spy).and.callFake(() => Promise.resolve([]));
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
