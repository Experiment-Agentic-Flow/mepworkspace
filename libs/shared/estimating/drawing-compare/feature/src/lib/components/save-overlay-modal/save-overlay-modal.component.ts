import { Component, Input } from '@angular/core';
import { of } from 'rxjs';

@Component({
  selector: 'mep-save-overlay-modal',
  templateUrl: './save-overlay-modal.component.html',
  styleUrls: ['./save-overlay-modal.component.scss'],
})
export class SaveOverlayModalComponent {
  @Input('') data = { input: '', label: '', cancel: '', submit: '', existingOverlays$: of([]), submitButtonIsEnabled: () => false };

  constructor() {}
}
