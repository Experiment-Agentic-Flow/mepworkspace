import { Component, OnInit, NgModule, Output, EventEmitter, Input } from '@angular/core';

@Component({
  selector: 'mep-auto-count',
  templateUrl: './auto-count.component.html',
  styleUrls: ['./auto-count.component.css']
})
export class AutoCountComponent implements OnInit {

  @Input() selectedObject: any;
  @Input() activeDrawing: any;
  @Output() searchDrawingEvent = new EventEmitter();

  search = {
    name: 'New Search',
    confidence: 0.6
  };

  customConfidence = false;
  advancedOrientation = false;
  showCustomRotationOptions = '';
  error = '';
  rotation = [];
  start = 0;
  end = 180;
  interval = 5;

  constructor() {}

  ngOnInit() {}

  resetConfidence() {}

  resetRotation() {}

  cardinalPoints() {}

  rotationRange() {}

  searchDrawing() {
    const searchBox = this.selectedObject.group[0];
    const searchRequest = {
      searchId: searchBox.searchId,
      centerx: searchBox.oCoords.tl.x,
      centery: searchBox.oCoords.tl.y,
      height: searchBox.height,
      width: searchBox.width,
      confidence: this.search.confidence,
      imageurl: this.activeDrawing.src,
      rotations: this.rotation,
     // delta: template.delta,
      isNew:  searchBox.searchId ? false : true,
      // bboxMinX: template.bbox_min_x,
      // bboxMinY: template.bbox_min_y,
      // bboxMaxX: template.bbox_max_x,
      // bboxMaxY: template.bbox_max_y,
      name: this.search.name
  };
    this.searchDrawingEvent.emit(searchRequest);
  }
}
