import { Drawing } from "../../models/drawing-model";


export class DrawingListModel {

  constructor(private drawing: Drawing, index? : number) { 
    this.index = index ? index: 0 ;
  }

    // get showChevron() { 
    //   console.log("eval show chevron");
    //   return false; }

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
    get index() : number {
      return this._index;
    }

    set index(value:number) {
      this._index = value;
    }

    get isConverting() {
      return this.drawing.isConverting;
    }

    get isReadOnly() {
      return this.isConverting;
    }

    private _index: number;
  }
