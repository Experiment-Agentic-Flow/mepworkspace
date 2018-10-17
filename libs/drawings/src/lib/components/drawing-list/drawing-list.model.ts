import { Drawing } from "../../+state/drawings.reducer";

export class DrawingListViewModel {
  
    constructor(private drawing: Drawing) { }
  
    get thumbnailPath(): any {
      return this.drawing.revisions.length > 0 ? this.drawing.revisions[this.drawing.revisions.length -1].thumbPath : ''
    }
  
    get name() { return this.drawing.name; }
    set name(name: string) {
      this.drawing.name = name; 
    }
  
    get type(): any {
      return this.drawing.drawingType;
    }
    
    get scale(): any {
      return this.drawing.scale ? this.drawing.scale.name : "No scale selected";
    }
  
    get uploadedDate(): any {
      return (this.drawing.revisions && this.drawing.revisions.length > 0) ? this.drawing.revisions[this.drawing.revisions.length -1].uploadedDate : ""
    }
  }