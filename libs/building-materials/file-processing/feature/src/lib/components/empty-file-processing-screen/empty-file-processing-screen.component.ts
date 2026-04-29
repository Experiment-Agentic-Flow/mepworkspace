import { Component, CUSTOM_ELEMENTS_SCHEMA, output } from '@angular/core';

@Component({
  selector: 'mep-empty-file-processing-screen',
  templateUrl: './empty-file-processing-screen.component.html',
  styleUrls: ['./empty-file-processing-screen.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class EmptyFileProcessingScreenComponent {
  readonly uploadClicked = output<void>();
}
