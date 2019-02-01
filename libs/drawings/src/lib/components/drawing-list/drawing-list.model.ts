import { Drawing } from "../../models/drawing-model";


export class DrawingListModel {
  constructor(public drawing: Drawing) { }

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

    get name(): string {
      return this.drawing.name.replace(/\.pdf$/i, '');
    }
    set name(name: string) {
      this.drawing.name = name;
    }

    get scale(): string {
      return this.drawing.scaleId ? this.drawing.scaleId : "Not set";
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
  }
