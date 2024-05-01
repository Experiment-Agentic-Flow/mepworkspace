import { Component, Input } from '@angular/core';

@Component({
  selector: 'mep-save-overlay-modal',
  templateUrl: './save-overlay-modal.component.html',
  styleUrls: ['./save-overlay-modal.component.scss'],
})
export class SaveOverlayModalComponent {
  @Input() data: any;

  constructor() {}
}
