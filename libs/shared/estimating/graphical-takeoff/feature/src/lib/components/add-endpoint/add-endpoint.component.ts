import { CommonModule } from '@angular/common';
import { Component, computed } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  AutoCountTakeoffAnnotation,
  ManualCountTakeoffAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AutoBranchingManager,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { TranslocoDirective } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';

@Component({
  selector: 'mep-add-endpoint',
  imports: [CommonModule, DxPopupModule, ReactiveFormsModule, TranslocoDirective],
  templateUrl: './add-endpoint.component.html',
  styleUrls: ['./add-endpoint.component.scss'],
})
export class AddEndpointComponent {
  endPointForm: FormGroup<{ name: FormControl<string> }> = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, this.noWhitespaceValidator],
      updateOn: 'submit',
    }),
  });

  readonly selectedAnnotationGroup = computed(() => {
    const groups = this.annotationsApi.selectedAnnotationGroups();
    return groups.length === 1 ? groups[0] : undefined;
  });

  readonly showAddEndpointPopup = this.sharedGraphicalTakeoffFacade.showAddEndpointPopup;

  constructor(
    private annotationsApi: AnnotationsApi,
    private autoBranchingManager: AutoBranchingManager,
    private logger: Logger,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {}

  private noWhitespaceValidator(control: AbstractControl): ValidationErrors | null {
    const raw = (control.value ?? '') as string;
    if (raw.length > 0 && raw.trim().length === 0) {
      return { whitespace: true };
    }
    return null;
  }

  setShowAddEndpointPopup(show: boolean) {
    this.sharedGraphicalTakeoffFacade.setShowAddEndpointPopup(show);
  }

  onAddEndpointContentReady(e) {
    const contentElement = e.component.content();

    // by removing the 'dx-popup-normal' class we remove padding=16px on dx-popup container
    contentElement.parentElement.classList.remove('dx-popup-normal');
  }

  onSubmit() {
    if (this.endPointForm.invalid) {
      this.endPointForm.markAllAsTouched();
      return;
    }

    if (this.annotationsApi.selectedAnnotationIds().length !== 1) {
      this.logger.warn('Expected exactly one selected annotation to create endpoint.');
      return;
    }

    const annotationId = this.annotationsApi.selectedAnnotationIds()[0];
    const name = this.endPointForm.value.name.trim();
    const annotationGroup = this.selectedAnnotationGroup();

    this.annotationsApi.scheduleAnnotationGroupUpdate(annotationGroup.id, (group) => {
      group.annotations.forEach((a) => {
        if (a.id === annotationId) {
          const annotation = a as ManualCountTakeoffAnnotation | AutoCountTakeoffAnnotation;
          annotation.endPoint = { name };

          if (!annotation.pointText) {
            annotation.pointText = name;
          }
        }
      });
    });

    this.endPointForm.reset();
    this.endPointForm.markAsUntouched();
    this.sharedGraphicalTakeoffFacade.setShowAddEndpointPopup(false);

    const startPointIds = this.sharedGraphicalTakeoffFacade.startPointsForConnection();

    if (startPointIds.length > 0) {
      this.autoBranchingManager.connectPointsToEndpoint(startPointIds, annotationId);

      // reset start points after creating connections
      this.sharedGraphicalTakeoffFacade.resetStartPointsForConnection();
    }
  }

  onCancel() {
    this.endPointForm.reset();
    this.endPointForm.markAsUntouched();
    this.sharedGraphicalTakeoffFacade.setShowAddEndpointPopup(false);
    // reset start points on cancel
    this.sharedGraphicalTakeoffFacade.resetStartPointsForConnection();
  }
}
