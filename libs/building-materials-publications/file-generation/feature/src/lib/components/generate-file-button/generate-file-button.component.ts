import { Component, CUSTOM_ELEMENTS_SCHEMA, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-generate-file-button',
  imports: [],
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
