import { TestBed } from '@angular/core/testing';
import { AnnotationGroup, AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationSerializer, ObjectValidator } from '@hcworkspace/shared/estimating/annotations/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
import FabricCanvasMock from '../../../../test/mocks/fabric-canvas-mock';
import { SymbolPointRenderer } from '../renderers/symbol-point.renderer';
import { AnnotationObjectLoader } from './annotation-object.loader';
import { AnnotationObjectStyler } from './annotation.object.styler';
import { FabricAnnotationConverter } from './fabric-annotation-converter';

describe('AnnotationReverter', () => {
  let annotationObjectLoader: AnnotationObjectLoader;
  let annotationObjectStyler: AnnotationObjectStyler;
  let annotationSerializer: AnnotationSerializer;
  let symbolPointRenderer: SymbolPointRenderer;
  let fabricAnnotationConverter: FabricAnnotationConverter;

  beforeEach(() => {
    annotationObjectStyler = MockService(AnnotationObjectStyler);
    spyOnAllFunctions(annotationObjectStyler);

    annotationSerializer = MockService(AnnotationSerializer);
    spyOnAllFunctions(annotationSerializer);

    fabricAnnotationConverter = MockService(FabricAnnotationConverter);
    spyOnAllFunctions(fabricAnnotationConverter);

    annotationSerializer.ungroup = jest
      .fn()
      .mockImplementation((group: AnnotationGroup) =>
        group.annotations.map((annotation) => ({ deserialized: true, ...annotation }))
      );

    symbolPointRenderer = MockService(SymbolPointRenderer);
    spyOnAllFunctions(symbolPointRenderer);

    jest.spyOn(console, 'error');

    jest.spyOn(ObjectValidator, 'objectEnsureIsValid').mockImplementation();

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
        {
          provide: FabricAnnotationConverter,
          useValue: fabricAnnotationConverter,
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
        }) as AnnotationGroup
    );
    if (length) {
      annotationDocuments.length = length;
    }
    return annotationDocuments;
  }

  describe('load', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });
    it('should return empty array if given no documents', async () => {
      const result = await annotationObjectLoader.load(null);
      expect(result).toEqual([]);
    });

    it('should add results to canvas if given a canvas', async () => {
      const canvas = FabricCanvasMock.getCanvas();

      jest.spyOn(fabricAnnotationConverter, 'fromAnnotationGroups').mockImplementation((docs) => {
        return docs.map((doc) => ({ ...doc.annotations[0], enlivened: true })) as any;
      });

      const docs = buildDocs(2);

      const result = await annotationObjectLoader.load(docs, {
        canvas,
      });

      expect(console.error).not.toHaveBeenCalled();

      expect(fabricAnnotationConverter.fromAnnotationGroups).toHaveBeenCalledWith(docs);
      expect(jest.spyOn(canvas, 'add').mock.calls.length).toBe(2);
      expect(canvas.add).toHaveBeenCalledWith(result[0]);
      expect(canvas.add).toHaveBeenCalledWith(result[1]);
    });

    it('should ensure each result is valid', async () => {
      const docs = buildDocs(2);

      jest.spyOn(fabricAnnotationConverter, 'fromAnnotationGroups').mockImplementation((docs) => {
        return docs.map((doc) => ({ ...doc.annotations[0], enlivened: true })) as any;
      });

      const result = await annotationObjectLoader.load(docs);

      expect(console.error).not.toHaveBeenCalled();

      expect(jest.spyOn(ObjectValidator, 'objectEnsureIsValid').mock.calls.length).toBe(2);
      expect(ObjectValidator.objectEnsureIsValid).toHaveBeenCalledWith(result[0]);
      expect(ObjectValidator.objectEnsureIsValid).toHaveBeenCalledWith(result[1]);
    });

    it('should clear canvas if given a canvas and no clearCanvas option', async () => {
      const canvas = FabricCanvasMock.getCanvas();
      const docs = buildDocs(2);

      jest.spyOn(fabricAnnotationConverter, 'fromAnnotationGroups').mockImplementation((docs) => {
        return docs.map((doc) => ({ ...doc.annotations[0], enlivened: true })) as any;
      });

      await annotationObjectLoader.load(docs, {
        canvas,
      });

      expect(console.error).not.toHaveBeenCalled();
      expect(canvas.clear).toHaveBeenCalled();
      expect(canvas.clear).toHaveBeenCalledBefore(jest.spyOn(canvas, 'add'));
    });

    it('should clear canvas if given a canvas and clearCanvas option = true', async () => {
      const canvas = FabricCanvasMock.getCanvas();
      const docs = buildDocs(2);

      jest.spyOn(fabricAnnotationConverter, 'fromAnnotationGroups').mockImplementation((docs) => {
        return docs.map((doc) => ({ ...doc.annotations[0], enlivened: true })) as any;
      });

      await annotationObjectLoader.load(docs, {
        canvas,
        clearCanvas: true,
      });

      expect(console.error).not.toHaveBeenCalled();
      expect(canvas.clear).toHaveBeenCalledBefore(jest.spyOn(canvas, 'add'));
    });

    it('should NOT clear canvas if given a canvas and clearCanvas option = false', async () => {
      const canvas = FabricCanvasMock.getCanvas();
      const docs = buildDocs(2);

      jest.spyOn(fabricAnnotationConverter, 'fromAnnotationGroups').mockImplementation((docs) => {
        return docs.map((doc) => ({ ...doc.annotations[0], enlivened: true })) as any;
      });

      await annotationObjectLoader.load(docs, {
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
        removeDecorations: jest.fn().mockName('obj2.removeDecorations'),
      };
      const obj3 = { id: 'test-id-3' };
      (canvas._objects as any[]).push(obj1, obj2, obj3);

      const docs = buildDocs(3);
      docs[0].annotations[0].id = obj1.id;
      docs[1].annotations[0].id = obj2.id;

      jest.spyOn(fabricAnnotationConverter, 'fromAnnotationGroups').mockImplementation((docs) => {
        return docs.map((doc) => ({ ...doc.annotations[0], enlivened: true })) as any;
      });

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
