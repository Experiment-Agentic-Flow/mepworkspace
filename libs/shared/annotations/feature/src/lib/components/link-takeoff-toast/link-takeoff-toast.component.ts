import { Component, Input } from '@angular/core';

@Component({
  selector: 'mep-link-takeoff-toast',
  templateUrl: './link-takeoff-toast.component.html',
  styleUrls: ['./link-takeoff-toast.component.scss'],
})
export class LinkTakeoffToastComponent {
  @Input() isShown: boolean;
  @Input() content: string;
}
