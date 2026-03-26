import { Component, CUSTOM_ELEMENTS_SCHEMA, DestroyRef, inject, signal, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  FileJob,
  ProcessingStep,
  PROCESSING_STEP_LABELS,
  PROCESSING_STEP_ICONS,
  FileJobStepName,
} from '@hcworkspace/building-materials/file-processing/model';
import { FilesService } from '@hcworkspace/building-materials/file-processing/data-access';
import { catchError, EMPTY, finalize, switchMap } from 'rxjs';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { FileStatusPopupContentComponent } from '../file-status-popup-content/file-status-popup-content.component';

const STEP_ROUTE_MAP: Record<FileJobStepName, ProcessingStep> = {
  [FileJobStepName.Ingestion]: ProcessingStep.Mapping,
  [FileJobStepName.Mapping]: ProcessingStep.Mapping,
  [FileJobStepName.BusinessRulesConfiguration]: ProcessingStep.BusinessRules,
  [FileJobStepName.RawDataTransformation]: ProcessingStep.RawDataTransformation,
  [FileJobStepName.MatchingAndComparison]: ProcessingStep.MatchingComparison,
};

@Component({
  selector: 'mep-file-processing-step-header',
  imports: [
    DatePipe,
    RouterOutlet,
    SharedUserInterfaceMepSpinnerModule,
    FileStatusPopupContentComponent,
  ],
  templateUrl: './file-processing-step-header.component.html',
  styleUrls: ['./file-processing-step-header.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FileProcessingStepHeaderComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly filesService = inject(FilesService);

  readonly fileId = toSignal(this.route.params);
  readonly file = signal<FileJob | null>(null);
  readonly isFileLoading = signal(false);
  readonly activeStep = signal<string>('');
  readonly isRequiredFieldsPopupOpen = signal(false);

  readonly steps = [
    { value: ProcessingStep.Mapping, label: PROCESSING_STEP_LABELS[ProcessingStep.Mapping], icon: PROCESSING_STEP_ICONS[ProcessingStep.Mapping], enabled: true },
    { value: ProcessingStep.BusinessRules, label: PROCESSING_STEP_LABELS[ProcessingStep.BusinessRules], icon: PROCESSING_STEP_ICONS[ProcessingStep.BusinessRules], enabled: false },
    { value: ProcessingStep.RawDataTransformation, label: PROCESSING_STEP_LABELS[ProcessingStep.RawDataTransformation], icon: PROCESSING_STEP_ICONS[ProcessingStep.RawDataTransformation], enabled: false },
    { value: ProcessingStep.MatchingComparison, label: PROCESSING_STEP_LABELS[ProcessingStep.MatchingComparison], icon: PROCESSING_STEP_ICONS[ProcessingStep.MatchingComparison], enabled: false },
  ];

  ngOnInit(): void {
    this.route.params
      .pipe(
        switchMap(({ fileId }) => {
          this.isFileLoading.set(true);
          this.file.set(null);

          return this.filesService.getFile(fileId).pipe(
            catchError(() => {
              this.router.navigate(['/file-processing/dashboard']);
              return EMPTY;
            }),
            finalize(() => this.isFileLoading.set(false))
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((file) => {
        this.file.set(file);
        const step = file.activeStep ? STEP_ROUTE_MAP[file.activeStep] : ProcessingStep.Mapping;
        this.activeStep.set(step);
        this.router.navigate([step], { relativeTo: this.route });
      });
  }

  selectStep(step: string): void {
    this.activeStep.set(step);
  }

  showRequiredFieldsPopup(): void {
    this.isRequiredFieldsPopupOpen.set(true);
  }

  hideRequiredFieldsPopup(): void {
    this.isRequiredFieldsPopupOpen.set(false);
  }

  onCancel(): void {
    this.router.navigate(['/file-processing/dashboard']);
  }
}
