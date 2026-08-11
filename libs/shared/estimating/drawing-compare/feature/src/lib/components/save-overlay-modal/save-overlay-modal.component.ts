import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { of } from 'rxjs';

@Component({
  selector: 'mep-save-overlay-modal',
  templateUrl: './save-overlay-modal.component.html',
  styleUrls: ['./save-overlay-modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SaveOverlayModalComponent {
  @Input() data = {
    input: '',
    existingOverlays$: of([]),
    submitButtonIsEnabled: () => false,
    secondaryCallback: () => {},
    primaryCallback: () => {},
  };

  constructor() {}
}
