import { Component } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/drawings/model'
@Component({
  selector: 'mep-thumbnail-cell-template',
  templateUrl: './thumbnail-cell-template.component.html',
  styleUrls: ['./thumbnail-cell-template.component.scss']
})
export class ThumbnailCellTemplateComponent {

  physicalDrawingImage = 'assets/estimation/images/physical-drawing.svg';
}
