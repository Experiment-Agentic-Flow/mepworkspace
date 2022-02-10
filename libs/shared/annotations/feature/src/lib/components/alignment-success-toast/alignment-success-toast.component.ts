import { Component, Input } from '@angular/core';

@Component({
  selector: 'mep-alignment-success-toast',
  templateUrl: './alignment-success-toast.component.html',
  styleUrls: ['./alignment-success-toast.component.scss']
})
export class AlignmentSuccessToastComponent {
  @Input() manualAlignmentComplete: boolean;
}
