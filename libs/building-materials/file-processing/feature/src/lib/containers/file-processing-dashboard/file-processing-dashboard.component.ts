import {
  Component,
  computed,
  CUSTOM_ELEMENTS_SCHEMA,
  effect,
  inject,
  Injector,
  OnDestroy,
  OnInit,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { UploadFileModalComponent } from '../../components/upload-file-modal/upload-file-modal.component';
import { EmptyFileProcessingScreenComponent } from '../../components/empty-file-processing-screen/empty-file-processing-screen.component';
import { FileProcessingDashboardGridComponent } from '../../components/file-processing-dashboard-grid/file-processing-dashboard-grid.component';
import { FileProcessingFacade } from '@hcworkspace/building-materials/file-processing/data-access';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { FileJob } from '@hcworkspace/building-materials/file-processing/model';
import { FileProcessingStatusPollingService } from '../../services/file-processing-status-polling.service';
import { FileProcessingToastService } from '../../services/file-processing-toast.service';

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
  providers: [FileProcessingStatusPollingService],
  templateUrl: './file-processing-dashboard.component.html',
  styleUrls: ['./file-processing-dashboard.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FileProcessingDashboardComponent implements OnInit, OnDestroy {
  readonly fileProcessingFacade = inject(FileProcessingFacade);
  private readonly statusPollingService = inject(FileProcessingStatusPollingService);
  private readonly injector = inject(Injector);
  readonly toastService = inject(FileProcessingToastService);

  readonly uploadFileModal = viewChild(UploadFileModalComponent);
  readonly dashboardGrid = viewChild(FileProcessingDashboardGridComponent);

  readonly files = toSignal(this.fileProcessingFacade.fileProcessingJobs$, { initialValue: [] as FileJob[] });
  readonly allExpanded = computed(() => this.dashboardGrid()?.allExpanded() ?? false);

  ngOnInit(): void {
    effect(
      () => {
        this.statusPollingService.sync(this.files(), () => this.fileProcessingFacade.getFiles());
      },
      { injector: this.injector }
    );

    this.fileProcessingFacade.getFiles();
  }

  ngOnDestroy(): void {
    this.statusPollingService.stopAll();
  }

  openModal(): void {
    this.uploadFileModal()?.openModal();
  }

  expandAll(): void {
    this.dashboardGrid()?.expandAll();
  }

  collapseAll(): void {
    this.dashboardGrid()?.collapseAll();
  }
}
