import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { UploadedFileInfoComponent } from '../uploaded-file-info/uploaded-file-info.component';
import { toSignal } from '@angular/core/rxjs-interop';
import { ProcessingStep, PROCESSING_STEP_LABELS, PROCESSING_STEP_ICONS } from '@hcworkspace/building-materials/file-processing/model';
import { UploadedFileMetadataComponent } from '../uploaded-file-metadata/uploaded-file-metadata.component';

@Component({
  selector: 'mep-file-processing-header',
  imports: [UploadedFileInfoComponent, UploadedFileMetadataComponent, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './file-processing-header.component.html',
  styleUrls: ['./file-processing-header.component.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class FileProcessingHeaderComponent {
  private readonly route = inject(ActivatedRoute);

  readonly fileId = toSignal(this.route.params);
  readonly activeStep = signal('mapping');
  readonly isRequiredFieldsPopupOpen = signal(false);

  readonly steps = [
    { value: ProcessingStep.Mapping, label: PROCESSING_STEP_LABELS[ProcessingStep.Mapping], icon: PROCESSING_STEP_ICONS[ProcessingStep.Mapping], enabled: true },
    { value: ProcessingStep.BusinessRules, label: PROCESSING_STEP_LABELS[ProcessingStep.BusinessRules], icon: PROCESSING_STEP_ICONS[ProcessingStep.BusinessRules], enabled: false },
    { value: ProcessingStep.RawDataTransformation, label: PROCESSING_STEP_LABELS[ProcessingStep.RawDataTransformation], icon: PROCESSING_STEP_ICONS[ProcessingStep.RawDataTransformation], enabled: false },
    { value: ProcessingStep.MatchingComparison, label: PROCESSING_STEP_LABELS[ProcessingStep.MatchingComparison], icon: PROCESSING_STEP_ICONS[ProcessingStep.MatchingComparison], enabled: false },
  ];

  selectStep(step: string): void {
    this.activeStep.set(step);
  }

  showRequiredFieldsPopup(): void {
    this.isRequiredFieldsPopupOpen.set(true);
  }

  hideRequiredFieldsPopup(): void {
    this.isRequiredFieldsPopupOpen.set(false);
  }
}
