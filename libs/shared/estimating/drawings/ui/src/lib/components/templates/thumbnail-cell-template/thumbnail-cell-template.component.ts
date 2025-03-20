import { Component } from '@angular/core';

@Component({
  selector: 'mep-thumbnail-cell-template',
  templateUrl: './thumbnail-cell-template.component.html',
  styleUrls: ['./thumbnail-cell-template.component.scss'],
  standalone: false
})
export class ThumbnailCellTemplateComponent {
  physicalDrawingImage = 'assets/estimation/images/physical-drawing.svg';
}
