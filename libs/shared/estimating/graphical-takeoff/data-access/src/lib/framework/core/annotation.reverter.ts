import { Injectable } from '@angular/core';
import { AnnotationGroup, LegacyAnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationSerializer } from '@hcworkspace/shared/estimating/annotations/util';
import { Subject } from 'rxjs';
import { AnnotationObjectLoader } from './annotation-object.loader';

@Injectable({
  providedIn: 'root',
})
export class AnnotationReverter {
  private readonly annotationsToRevertById = new Map<string, Partial<LegacyAnnotationGroup>>();

  /** The canvas where reversion will be applied. */
  private canvas: fabric.Canvas;

  private annotationsRevertedSubject = new Subject<void>();

  annotationsReverted$ = this.annotationsRevertedSubject.asObservable();

  constructor(
    private annotationObjectLoader: AnnotationObjectLoader,
    private annotationSerializer: AnnotationSerializer
  ) {}

  /**
   * Registers an object to later be reverted to its current state (will not
   * re-register new state for an already registered object).
   */
  registerObjectToRevert(object) {
    if (this.annotationsToRevertById.has(object.id)) {
      return;
    }

    if (object.canvas) {
      this.canvas = object.canvas; // assuming all objects that will be reverted belong to the same canvas
    }

    const serialized = this.annotationSerializer.serializeObject(object);
    const annotation = this.annotationSerializer.groupRawShapes([serialized.rawShape]);
    this.annotationsToRevertById.set(object.id, annotation as LegacyAnnotationGroup);
  }

  /**
   * Reverts all objects previously registered to be reverted.
   * @fires ANNOTATION_EVENTS.annotationsReverted
   * @returns objects that replaced the objects to be reverted
   */
  async revert(): Promise<fabric.Object[]> {
    if (this.annotationsToRevertById.size < 1) {
      return [];
    }

    const annotations = [...this.annotationsToRevertById.values()] as AnnotationGroup[];
    this.clearObjectsToRevert();

    if (!this.canvas) {
      return [];
    }

    const loadedObjects = await this.annotationObjectLoader.load(annotations, {
      canvas: this.canvas,
      clearCanvas: false,
    });

    if (loadedObjects.length < 1) {
      return [];
    }

    this.annotationsRevertedSubject.next();
    return loadedObjects;
  }

  /**
   * Clears all objects previously registered to be reverted (so they will not be reverted).
   */
  clearObjectsToRevert() {
    this.annotationsToRevertById.clear();
  }
}
