import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';

@Component({
  selector: 'mep-generate-file-button',
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule],
  templateUrl: './generate-file-button.component.html',
  styleUrls: ['./generate-file-button.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class GenerateFileButtonComponent {
  private router = inject(Router);

  openGenerateNewFileWizard(): void {
    this.router.navigate(['/file-generation/wizard']);
  }
}
