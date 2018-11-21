import { Drawing } from "../../+state/drawings.reducer";

export class DrawingListModel {
  
    constructor(private drawing: Drawing) { }
  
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
      return this.drawing.scale ? this.drawing.scale.name : "No scale selected";
    }
  
    get uploadedDate(): string {
      return (this.drawing.revisions && this.drawing.revisions.length > 0) ? this.drawing.revisions[this.drawing.revisions.length -1].uploadedDate : ""
    }
  }