import { Component, CUSTOM_ELEMENTS_SCHEMA, viewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { UploadFileModalComponent } from '../../components/upload-file-modal/upload-file-modal.component';
import { EmptyFileProcessingScreenComponent } from '../../components/empty-file-processing-screen/empty-file-processing-screen.component';
import { FileProcessingDashboardGridComponent } from '../../components/file-processing-dashboard-grid/file-processing-dashboard-grid.component';

@Component({
  selector: 'mep-file-processing-dashboard',
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    UploadFileModalComponent,
    EmptyFileProcessingScreenComponent,
    FileProcessingDashboardGridComponent,
  ],
  templateUrl: './file-processing-dashboard.component.html',
  styleUrls: ['./file-processing-dashboard.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FileProcessingDashboardComponent {
  readonly uploadFileModal = viewChild(UploadFileModalComponent);

  openModal(): void {
    this.uploadFileModal()?.openModal();
  }
}
