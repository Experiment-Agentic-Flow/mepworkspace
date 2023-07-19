import { Injectable } from '@angular/core';
import { AnnotationGroup, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationSerializer } from '@hcworkspace/shared/estimating/annotations/util';
import { FabricAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import { ObjectValidator } from 'libs/shared/estimating/annotations/util/src/lib/object.validator';
import { SymbolPointRenderer } from '../renderers/symbol-point.renderer';
import { AnnotationObjectStyler } from './annotation.object.styler';

@Injectable({
  providedIn: 'root',
})
export class AnnotationObjectLoader {
  constructor(
    private annotationObjectStyler: AnnotationObjectStyler,
    private annotationSerializer: AnnotationSerializer,
    private symbolPointRenderer: SymbolPointRenderer
  ) {}

  /**
   * @returns annotation objects
   */
  async load(
    serializedAnnotations: AnnotationGroup[],
    options?: {
      canvas?: fabric.Canvas;
      clearCanvas?: boolean;
    }
  ) {
    if (!Array.isArray(serializedAnnotations)) {
      return [];
    }

    options = Object.assign(
      {
        canvas: null,
        clearCanvas: true,
      },
      options || {}
    );

    if (options.clearCanvas) {
      options.canvas?.clear();
    }

    const deserialized: UngroupedAnnotation[] = [];
    serializedAnnotations.forEach((serializedAnnotation) => {
      try {
        deserialized.push(...this.annotationSerializer.ungroup(serializedAnnotation));
      } catch (err) {
        console.error('Failed to deserialize annotation document.', err);
      }
      return deserialized;
    });

    const enlivenedObjects: FabricAnnotation[] = [];
    deserialized.forEach((obj) => {
      try {
        if (!obj || !obj.type) {
          throw new Error('The type of the object to be enlivened is falsy.');
        }

        const klass = fabric.util.getKlass(obj.type, undefined);
        klass.fromObject(obj, function (enlivened, error) {
          if (error) {
            throw error;
          }
          if (!enlivened) {
            throw new Error('Enlivened object is falsy.');
          }

          enlivenedObjects.push(enlivened);
        });
      } catch (err) {
        console.error('Failed to enliven deserialized annotation object.', err);
      }
    });

    const symbolPointIdsToLoad = new Set<string>();

    const result: FabricAnnotation[] = [];

    enlivenedObjects.forEach((obj) => {
      try {
        if ('symbolPointId' in obj && obj.symbolPointId) {
          symbolPointIdsToLoad.add(obj.symbolPointId);
        }

        ObjectValidator.objectEnsureIsValid(obj);
        this.annotationObjectStyler.setSpecialStyle(obj);

        if (options.canvas) {
          if (!options.clearCanvas) {
            this.findAndRemoveDuplicate(obj, options.canvas);
          }
          options.canvas.add(obj);
        }

        result.push(obj);
      } catch (err) {
        console.error('Failed to load annotation object.', err);
      }
    });

    const loadSymbolPoints = this.symbolPointRenderer.cacheSymbolPoints([...symbolPointIdsToLoad]);
    await loadSymbolPoints;

    return result;
  }

  private findAndRemoveDuplicate(obj, canvas) {
    try {
      const duplicate = canvas.getObjects().find((x) => x.id === obj.id);
      if (duplicate) {
        duplicate.decorations && duplicate.removeDecorations();
        canvas.remove(duplicate);
      }
    } catch (err) {
      console.error('Failed to identify and remove a duplicate of the annotation being loaded.', err);
    }
  }
}
