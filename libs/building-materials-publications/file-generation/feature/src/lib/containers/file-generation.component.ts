import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';

@Component({
  selector: 'mep-file-generation',
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule],
  templateUrl: './file-generation.component.html',
  styleUrl: './file-generation.component.scss',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FileGenerationComponent {
  protected showNoFilesMessage = true;

  openGenerateNewFileWizard(): void {}
}
