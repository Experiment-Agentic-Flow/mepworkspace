import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, OnInit, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { UploadFileModalComponent } from '../../components/upload-file-modal/upload-file-modal.component';
import { EmptyFileProcessingScreenComponent } from '../../components/empty-file-processing-screen/empty-file-processing-screen.component';
import { FileProcessingDashboardGridComponent } from '../../components/file-processing-dashboard-grid/file-processing-dashboard-grid.component';
import { FileProcessingFacade } from 'libs/building-materials/file-processing/data-access/src/lib/+state/file-processing.facade';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

@Component({
  selector: 'mep-file-processing-dashboard',
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    UploadFileModalComponent,
    EmptyFileProcessingScreenComponent,
    FileProcessingDashboardGridComponent,
    SharedUserInterfaceMepSpinnerModule,
  ],
  templateUrl: './file-processing-dashboard.component.html',
  styleUrls: ['./file-processing-dashboard.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FileProcessingDashboardComponent implements OnInit {
  readonly fileProcessingFacade = inject(FileProcessingFacade);

  readonly uploadFileModal = viewChild(UploadFileModalComponent);
  readonly dashboardGrid = viewChild(FileProcessingDashboardGridComponent);

  readonly files = toSignal(this.fileProcessingFacade.fileProcessingJobs$);

  ngOnInit(): void {
    this.fileProcessingFacade.getFiles();
  }

  openModal(): void {
    this.uploadFileModal()?.openModal();
  }

  expandAll(): void {
    this.dashboardGrid()?.expandAll();
  }
}
