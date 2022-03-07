import { Drawing } from '@hcworkspace/shared/drawings/data-access';

export class DrawingListModel {
  constructor(public drawing: Drawing) {
    this._drawingName = drawing.name;
  }

  get id(): string {
    return this.drawing.id;
  }

  get thumbnailPath(): string {
    return this.drawing.thumbnailPath;
  }

  get imagePath(): string {
    return this.drawing.imagePath;
  }

  get order(): number {
    return this.drawing.order;
  }

  private _drawingName;
  get name(): string {
    return this._drawingName;
  }
  set name(name: string) {
    this._drawingName = name;
  }

  get createdDate(): string {
    return this.drawing.createdDate;
  }

  get isConverting() {
    return this.drawing.isConverting;
  }

  get disabled() {
    return this.isConverting;
  }

  get rotation() {
    return this.drawing.rotation;
  }

  get hasAnnotations() {
    return this.drawing.hasAnnotations;
  }

  get transformMatrix() {
    return this.drawing.transformMatrix;
  }

  get derivedHeight() {
    return this.drawing.derivedHeight;
  }

  get derivedWidth() {
    return this.drawing.derivedWidth;
  }

}
