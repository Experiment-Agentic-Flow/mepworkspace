import { Component, Input } from '@angular/core';

@Component({
  selector: 'mep-canvas-alert',
  templateUrl: './canvas-alert.component.html',
  styleUrls: ['./canvas-alert.component.scss'],
})
export class CanvasAlertComponent {
  @Input() message: string;
}
