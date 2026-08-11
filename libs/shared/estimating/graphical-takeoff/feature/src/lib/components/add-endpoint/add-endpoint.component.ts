import { Component, computed, viewChild, ElementRef, ChangeDetectionStrategy } from '@angular/core';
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
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { verticalLength } from '@hcworkspace/shared/estimating/user-company-settings/model';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { SharedUserInterfaceToggleButtonModule } from '@hcworkspace/shared/user-interface/toggle-button';
import { TranslocoDirective } from '@jsverse/transloco';
import { DxPopupModule, DxTooltipModule } from 'devextreme-angular';

@Component({
  selector: 'mep-add-endpoint',
  imports: [
    DxPopupModule,
    DxTooltipModule,
    SharedUserInterfaceToggleButtonModule,
    ReactiveFormsModule,
    TranslocoDirective,
  ],
  templateUrl: './add-endpoint.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./add-endpoint.component.scss'],
})
export class AddEndpointComponent {
  readonly endpointNameInput = viewChild<ElementRef<HTMLInputElement>>('endpointNameInput');

  endPointForm: FormGroup<{
    name: FormControl<string>;
    includeAdder: FormControl<boolean>;
    adder: FormControl<string>;
  }> = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, this.noWhitespaceValidator],
      updateOn: 'submit',
    }),
    includeAdder: new FormControl(false, { nonNullable: true }),
    adder: new FormControl('', { nonNullable: true }),
  });

  readonly selectedAnnotationGroup = computed(() => {
    const groups = this.annotationsApi.selectedAnnotationGroups();
    return groups.length === 1 ? groups[0] : undefined;
  });

  readonly showAddEndpointPopup = this.sharedGraphicalTakeoffFacade.showAddEndpointPopup;
  readonly isAdderMode = computed(
    () => this.sharedUserCompanySettingsApi.canvasSettings().verticalLength === verticalLength.adder
  );

  constructor(
    private annotationsApi: AnnotationsApi,
    private autoBranchingManager: AutoBranchingManager,
    private logger: Logger,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private sharedUserCompanySettingsApi: SharedUserCompanySettingsApi
  ) {}

  onIncludeAdderChange(event: { value: boolean }): void {
    this.endPointForm.controls.includeAdder.setValue(event.value);
  }

  private noWhitespaceValidator(control: AbstractControl): ValidationErrors | null {
    const raw = (control.value ?? '') as string;
    if (raw.length > 0 && raw.trim().length === 0) {
      return { whitespace: true };
    }
    return null;
  }

  onAddEndpointContentReady(e) {
    const contentElement = e.component.content();

    // by removing the 'dx-popup-normal' class we remove padding=16px on dx-popup container
    contentElement.parentElement.classList.remove('dx-popup-normal');
  }

  onPopupShown() {
    this.endpointNameInput().nativeElement.focus();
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
    const includeAdder = this.endPointForm.value.includeAdder;
    const adderRaw = this.endPointForm.value.adder;
    const adder = includeAdder ? (adderRaw !== '' ? Number(adderRaw) : 0) : undefined;
    const annotationGroup = this.selectedAnnotationGroup();

    this.annotationsApi.scheduleAnnotationGroupUpdate(annotationGroup.id, (group) => {
      group.annotations.forEach((a) => {
        if (a.id === annotationId) {
          const annotation = a as ManualCountTakeoffAnnotation | AutoCountTakeoffAnnotation;
          annotation.endPoint = { name, adder };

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
      this.sharedGraphicalTakeoffFacade.resetStartPointsForConnection();
      this.autoBranchingManager.connectPointsToEndpoint(startPointIds, annotationId);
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
