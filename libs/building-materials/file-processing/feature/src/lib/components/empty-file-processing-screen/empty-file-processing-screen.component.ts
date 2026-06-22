import { Component, output } from '@angular/core';
import { ModusWcButton, ModusWcIcon } from '@trimble-oss/moduswebcomponents-angular';

@Component({
  selector: 'mep-empty-file-processing-screen',
  imports: [ModusWcButton, ModusWcIcon],
  templateUrl: './empty-file-processing-screen.component.html',
  styleUrls: ['./empty-file-processing-screen.component.scss'],
})
export class EmptyFileProcessingScreenComponent {
  readonly uploadClicked = output<void>();
}
