import { Component, computed, effect, untracked, ChangeDetectionStrategy } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { verticalLength } from '@hcworkspace/shared/estimating/user-company-settings/model';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'mep-annotation-adder-elevation',
  templateUrl: './annotation-adder-elevation.component.html',
  styleUrls: ['./annotation-adder-elevation.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AnnotationAdderElevationComponent {
  readonly form = new FormGroup({
    adderElevation: new FormControl<number>(undefined),
  });
  get formControl() {
    return this.form.controls.adderElevation;
  }

  private readonly formValue = toSignal(this.formControl.valueChanges);
  private readonly formStatus = toSignal(this.formControl.statusChanges);

  private readonly verticalLengthSetting = computed(() => this.userCompanySettingsApi.canvasSettings().verticalLength);

  readonly mode = computed(() => {
    const value =
      this.annotationsFacade.selectedAnnotationHasAdderOrElevation() || this.verticalLengthSetting().toLowerCase();
    return value === 'adder' ? verticalLength.adder : verticalLength.elevation;
  });

  readonly inputPlaceholder = computed(() => {
    return this.annotationsFacade.selectedAnnotationsAdderElevation().length > 1
      ? this.translocoService.translate('stylesFeature.style.multipleValues')
      : '';
  });

  readonly minValue = computed(() => (this.mode() === verticalLength.adder ? 0 : -9999));

  constructor(
    private translocoService: TranslocoService,
    private annotationsFacade: AnnotationsFacade,
    private userCompanySettingsApi: SharedUserCompanySettingsApi
  ) {
    effect(() => {
      this.formControl.setValidators([Validators.required, Validators.min(this.minValue()), Validators.max(9999)]);
    });

    effect(() => {
      const values = this.annotationsFacade.selectedAnnotationsAdderElevation();
      const value = values.length === 1 ? values[0] : undefined;
      if (this.formControl.value !== value) {
        this.formControl.setValue(value, { emitEvent: false });
      }
    });

    effect(() => {
      if (this.formStatus() !== 'VALID') {
        return;
      }

      const value = this.formValue();

      untracked(() => {
        const groups = this.annotationsFacade.selectedAnnotationGroups();
        const annotationIds = this.annotationsFacade.selectedAnnotationIds();
        this.annotationsFacade.scheduleAnnotationGroupsUpdate(groups, (group) => {
          this.annotationsFacade.updateHelper.updateGroup_setAdderOrElevation(
            group,
            annotationIds,
            this.mode() === verticalLength.adder ? 'adder' : 'elevation',
            value
          );
        });
      });
    });
  }
}
