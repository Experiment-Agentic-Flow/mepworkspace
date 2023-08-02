import { TestBed } from '@angular/core/testing';
import { AnnotationGroup, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationSerializer, ObjectValidator } from '@hcworkspace/shared/estimating/annotations/util';
import { FabricAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import { MockService } from 'ng-mocks';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock.spec';
import { SymbolPointRenderer } from '../renderers/symbol-point.renderer';
import { AnnotationObjectLoader } from './annotation-object.loader';
import { AnnotationObjectStyler } from './annotation.object.styler';

describe('AnnotationReverter', () => {
  let annotationObjectLoader: AnnotationObjectLoader;
  let annotationObjectStyler: AnnotationObjectStyler;
  let annotationSerializer: AnnotationSerializer;
  let symbolPointRenderer: SymbolPointRenderer;

  let spies;
  beforeEach(() => {
    annotationObjectStyler = MockService(AnnotationObjectStyler);
    spyOnAllFunctions(annotationObjectStyler);

    annotationSerializer = MockService(AnnotationSerializer);
    spyOnAllFunctions(annotationSerializer);

    (annotationSerializer.ungroup as jasmine.Spy).and.callFake((group: AnnotationGroup) =>
      group.annotations.map((annotation) => ({ deserialized: true, ...annotation }))
    );

    symbolPointRenderer = MockService(SymbolPointRenderer);
    spyOnAllFunctions(symbolPointRenderer);

    spyOn(console, 'error').and.callThrough();

    spies = {
      fabric: {
        util: {
          getKlass: {},
        },
      },
    };

    spyOn(fabric.util, 'getKlass').and.callFake((type) => {
      if (!spies.fabric.util.getKlass[type]) {
        spies.fabric.util.getKlass[type] = {};
      }
      if (!spies.fabric.util.getKlass[type].fromObject) {
        spies.fabric.util.getKlass[type].fromObject = jasmine
          .createSpy(`[${type}]fromObject`)
          .and.callFake((o, cb) => cb(Object.assign({ type, enlivened: true }, o)));
      }

      return { fromObject: spies.fabric.util.getKlass[type].fromObject };
    });

    spyOn(ObjectValidator, 'objectEnsureIsValid');

    annotationObjectLoader = TestBed.configureTestingModule({
      providers: [
        {
          provide: AnnotationObjectStyler,
          useValue: annotationObjectStyler,
        },
        {
          provide: AnnotationSerializer,
          useValue: annotationSerializer,
        },
        {
          provide: SymbolPointRenderer,
          useValue: symbolPointRenderer,
        },
      ],
    }).inject(AnnotationObjectLoader);
  });

  function buildDocs(length): (AnnotationGroup & { deserialized?: boolean; enlivened?: boolean })[] {
    const annotationDocuments = [
      { type: AnnotationType.circle, id: '0' },
      { type: AnnotationType.line, id: '1' },
      { type: AnnotationType.circle, id: '2' },
      { type: AnnotationType.line, id: '3' },
      { type: AnnotationType.circle, id: '4' },
      { type: AnnotationType.line, id: '5' },
    ].map(
      (annotation) =>
        ({
          annotations: [annotation],
        } as AnnotationGroup)
    );
    if (length) {
      annotationDocuments.length = length;
    }
    return annotationDocuments;
  }

  describe('load', () => {
    it('should return empty array if given no documents', async () => {
      const result = await annotationObjectLoader.load(null);
      expect(result).toEqual([]);
    });

    it('should deserialize and enliven objects', async () => {
      const result = await annotationObjectLoader.load(buildDocs(2));

      expect(console.error).not.toHaveBeenCalled();

      const deserializeCalls = (annotationSerializer.ungroup as jasmine.Spy).calls.all();
      expect(deserializeCalls.length).toBe(2);
      expect(deserializeCalls[0].args[0]).toEqual(buildDocs(2)[0]);
      expect(deserializeCalls[1].args[0]).toEqual(buildDocs(2)[1]);

      const fromObject0 = spies.fabric.util.getKlass[buildDocs(2)[0].annotations[0].type].fromObject.calls.all();
      expect(
        fromObject0.some((call) => {
          return call.args[0].id === buildDocs(2)[0].annotations[0].id && call.args[0].deserialized === true;
        })
      ).toBe(true);

      const expected = buildDocs(2).map((x) => ({
        deserialized: true,
        enlivened: true,
        ...x.annotations[0],
      })) as any as FabricAnnotation[];
      expect(result).toEqual(expected);
    });

    it('should add results to canvas if given a canvas', async () => {
      const canvas = FabricCanvasMock.getCanvas();

      const result = await annotationObjectLoader.load(buildDocs(2), {
        canvas,
      });

      expect(console.error).not.toHaveBeenCalled();

      expect((canvas.add as jasmine.Spy).calls.count()).toBe(2);
      expect(canvas.add).toHaveBeenCalledWith(result[0]);
      expect(canvas.add).toHaveBeenCalledWith(result[1]);
    });

    it('should ensure each result is valid', async () => {
      const result = await annotationObjectLoader.load(buildDocs(2));

      expect(console.error).not.toHaveBeenCalled();

      expect((ObjectValidator.objectEnsureIsValid as jasmine.Spy).calls.count()).toBe(2);
      expect(ObjectValidator.objectEnsureIsValid).toHaveBeenCalledWith(result[0]);
      expect(ObjectValidator.objectEnsureIsValid).toHaveBeenCalledWith(result[1]);
    });

    it('should clear canvas if given a canvas and no clearCanvas option', async () => {
      const canvas = FabricCanvasMock.getCanvas();

      await annotationObjectLoader.load(buildDocs(2), {
        canvas,
      });

      expect(console.error).not.toHaveBeenCalled();
      expect(canvas.clear).toHaveBeenCalled();
      expect(canvas.clear).toHaveBeenCalledBefore(canvas.add as jasmine.Spy);
    });

    it('should clear canvas if given a canvas and clearCanvas option = true', async () => {
      const canvas = FabricCanvasMock.getCanvas();

      await annotationObjectLoader.load(buildDocs(2), {
        canvas,
        clearCanvas: true,
      });

      expect(console.error).not.toHaveBeenCalled();
      expect(canvas.clear).toHaveBeenCalledBefore(canvas.add as jasmine.Spy);
    });

    it('should NOT clear canvas if given a canvas and clearCanvas option = false', async () => {
      const canvas = FabricCanvasMock.getCanvas();

      await annotationObjectLoader.load(buildDocs(2), {
        canvas,
        clearCanvas: false,
      });

      expect(console.error).not.toHaveBeenCalled();
      expect(canvas.clear).not.toHaveBeenCalled();
    });

    it('should find and remove duplicates if given a canvas and clearCanvas option = false', async () => {
      const canvas = FabricCanvasMock.getCanvas();
      const obj1 = { id: 'test-id-1' };
      const obj2 = {
        id: 'test-id-2',
        decorations: true,
        removeDecorations: jasmine.createSpy('obj2.removeDecorations'),
      };
      const obj3 = { id: 'test-id-3' };
      (canvas._objects as any[]).push(obj1, obj2, obj3);

      const docs = buildDocs(3);
      docs[0].annotations[0].id = obj1.id;
      docs[1].annotations[0].id = obj2.id;

      await annotationObjectLoader.load(docs, {
        canvas,
        clearCanvas: false,
      });

      expect(canvas.remove).toHaveBeenCalledWith(obj1 as any);
      expect(canvas.remove).toHaveBeenCalledWith(obj2 as any);
      expect(canvas.remove).not.toHaveBeenCalledWith(obj3 as any);
      expect(obj2.removeDecorations).toHaveBeenCalled();
    });
  });
});
