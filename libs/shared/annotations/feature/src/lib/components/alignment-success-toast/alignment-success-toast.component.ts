import { Component, Input } from '@angular/core';
import { DrawingCompareMode } from '@hcworkspace/shared/annotations/model';

@Component({
  selector: 'mep-alignment-success-toast',
  templateUrl: './alignment-success-toast.component.html',
  styleUrls: ['./alignment-success-toast.component.scss']
})
export class AlignmentSuccessToastComponent {
  @Input() drawingCompareMode: DrawingCompareMode;
  
  DrawingCompareMode: any = DrawingCompareMode;
}
