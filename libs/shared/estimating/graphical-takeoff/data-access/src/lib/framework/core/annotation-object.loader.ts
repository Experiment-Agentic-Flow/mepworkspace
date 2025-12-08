import { Injectable } from '@angular/core';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { ObjectValidator } from '@hcworkspace/shared/estimating/annotations/util';
import { FabricAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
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
  ): Promise<FabricAnnotation[]> {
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

    const annotations = this.fabricAnnotationConverter.fromAnnotationGroups(serializedAnnotations);
    const symbolPointIdsToLoad = new Set<string>();

    const result: FabricAnnotation[] = [];

    annotations.forEach((annotation) => {
      try {
        if ('symbolPointId' in annotation && annotation.symbolPointId) {
          symbolPointIdsToLoad.add(annotation.symbolPointId);
        }

        ObjectValidator.objectEnsureIsValid(annotation);
        this.annotationObjectStyler.setSpecialStyle(annotation);

        if (options.canvas) {
          if (!options.clearCanvas) {
            this.findAndRemoveDuplicate(annotation, options.canvas);
          }
          options.canvas.add(annotation);
        }

        result.push(annotation);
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
