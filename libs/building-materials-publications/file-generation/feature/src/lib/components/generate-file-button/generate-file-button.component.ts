import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-generate-file-button',
  imports: [],
  templateUrl: './generate-file-button.component.html',
  styleUrls: ['./generate-file-button.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class GenerateFileButtonComponent {
  private router = inject(Router);

  openGenerateNewFileWizard(): void {
    this.router.navigate(['/file-generation/wizard']);
  }
}
