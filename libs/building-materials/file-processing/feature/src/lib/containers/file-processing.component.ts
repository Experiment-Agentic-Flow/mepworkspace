import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { UploadFileModalComponent } from '../components/upload-file-modal/upload-file-modal.component';

@Component({
  selector: 'mep-file-processing',
  imports: [CommonModule, TranslocoModule, TranslocoLocaleModule, UploadFileModalComponent],
  templateUrl: './file-processing.component.html',
  styleUrls: ['./file-processing.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FileProcessingComponent {
  private readonly router = inject(Router);
  readonly uploadFileModal = viewChild(UploadFileModalComponent);

  openModal(): void {
    this.uploadFileModal()?.openModal();
  }

  navigateToMapping(): void {
    const fileId = '1'; // Mocked file ID
    this.router.navigate(['/file-processing', fileId, 'mapping']);
  }
}
