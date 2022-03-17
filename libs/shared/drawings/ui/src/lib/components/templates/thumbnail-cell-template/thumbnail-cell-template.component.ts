import { Component } from '@angular/core';
import { Drawing } from '@hcworkspace/shared/drawings/data-access'
@Component({
  selector: 'mep-thumbnail-cell-template',
  templateUrl: './thumbnail-cell-template.component.html',
  styleUrls: ['./thumbnail-cell-template.component.scss']
})
export class ThumbnailCellTemplateComponent { 

  physicalDrawingImage = 'assets/estimation/images/physical-drawing-grey.svg';

  getTransformationStyle(data: Drawing) {
    
    let style: Object =  { 'transform': 'rotate('+data.rotation+'deg)' };
    if(data.transformMatrix) {
      const {a,b,tx,c,d,ty} = data.transformMatrix;
      style = { 'transform': 'rotate( '+data.rotation+'deg) matrix( '+a+', '+b+', '+c+', '+d+', 0, 0 )' };
    }

    return style;
  }
}
