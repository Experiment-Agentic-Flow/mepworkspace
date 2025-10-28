import { Injectable } from '@angular/core';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { ObjectValidator } from '@hcworkspace/shared/estimating/annotations/util';
import { fabric } from 'fabric';
import { SymbolPointRenderer } from '../renderers/symbol-point.renderer';
import { AnnotationObjectStyler } from './annotation.object.styler';
import { FabricAnnotationConverter } from './fabric-annotation-converter';

@Injectable({
  providedIn: 'root',
})
export class AnnotationObjectLoader {
  constructor(
    private annotationObjectStyler: AnnotationObjectStyler,
    private symbolPointRenderer: SymbolPointRenderer,
    private fabricAnnotationConverter: FabricAnnotationConverter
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

    const result = this.fabricAnnotationConverter.fromAnnotationGroups(serializedAnnotations);
    const symbolPointIdsToLoad = new Set<string>();

    result.forEach((obj) => {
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
