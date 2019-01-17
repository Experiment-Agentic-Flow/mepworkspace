import { Drawing } from "../../models/drawing-model";


export class DrawingListModel {

  constructor(private drawing: Drawing) { }

    get id(): string {
      return this.drawing.id;
    }

    get thumbnailPath(): string {
      return this.drawing.revisions.length > 0 ? this.drawing.revisions[this.drawing.revisions.length -1].thumbPath : ''
    }

    get imagePath(): string {
      return this.drawing.revisions.length > 0 ? this.drawing.revisions[this.drawing.revisions.length -1].path : ''
    }

    get name(): string {
      return this.drawing.name.replace(/\.pdf$/i, '');
    }
    set name(name: string) {
      this.drawing.name = name;
    }

    get type(): string {
      return this.drawing.drawingType;
    }

    get scale(): string {
      return this.drawing.scale ? this.drawing.scale.name : "Not set";
    }

    get uploadedDate(): string {
      return (this.drawing.revisions && this.drawing.revisions.length > 0) ? this.drawing.revisions[this.drawing.revisions.length -1].uploadedDate : ""
    }

    get isConverting() {
      return this.drawing.isConverting;
    }

    get disabled() { 
      return this.isConverting;
    }

    private _index: number;
  }
