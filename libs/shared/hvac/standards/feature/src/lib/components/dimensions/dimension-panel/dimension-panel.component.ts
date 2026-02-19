import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { CreateDimensionRequest, Shape, Dimension } from '@hcworkspace/shared/hvac/standards/model';
import { take } from 'rxjs/operators';
import { MeasurementType, UnitConversionService } from '../../../services/unit-conversion.service';
import { TranslocoService, TranslocoModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { featureScopeFactory, featureScopeName } from '../../../transloco.scope';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgClass } from '@angular/common';
import { SharedUserInterfaceMepSliderPanelModule } from '@hcworkspace/shared/user-interface/mep-slider-panel';

@Component({
  selector: 'mep-hvac-dimension-panel',
  templateUrl: './dimension-panel.component.html',
  styleUrls: ['./dimension-panel.component.scss'],
  standalone: true,
  imports: [
    TranslocoModule,
    SharedUserInterfaceMepSliderPanelModule,
    FormsModule,
    ReactiveFormsModule,
    NgClass,
    NgSelectModule,
  ],
  providers: [
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class DimensionPanelComponent implements OnInit {
  @Input({ required: true }) shape: string;
  @Input({ required: true }) existingDimensions: Dimension[];

  @Output() openPanelEvent = new EventEmitter();
  @Output() closePanelEvent = new EventEmitter();

  private dimensionMin;
  private dimensionMax;

  dimensionForm: FormGroup;
  isAddDimensionDisabled = true;
  invalidDimension = false;
  invalidDimensionText = '';
  isDimensionsPanelVisible = false;
  gaugeList = [...Array(50).keys()].map((num) => num + 1);

  constructor(
    private formBuilder: FormBuilder,
    private unitConversionService: UnitConversionService,
    private translocoService: TranslocoService,
    readonly hvacStandardsFacade: HvacStandardsFacade
  ) {
    this.dimensionMin = this.unitConversionService.getDisplayMinLongSideDimension();
    this.dimensionMax = this.unitConversionService.getDisplayMaxLongSideDimension();
  }

  ngOnInit(): void {
    this.dimensionForm = new FormGroup({});
    this.dimensionForm = this.createFormObject();
  }

  openPanel(): void {
    this.dimensionForm.reset();
    this.isAddDimensionDisabled = true;
    this.isDimensionsPanelVisible = true;
    this.invalidDimension = false;
    this.openPanelEvent.emit();
  }

  closePanel(): void {
    this.isDimensionsPanelVisible = false;
    this.closePanelEvent.emit();
  }

  cancelForm(): void {
    this.dimensionForm.reset();
    this.closePanel();
  }

  onFormSubmit(): void {
    this.hvacStandardsFacade.selectedPressureClassId$.pipe(take(1)).subscribe((selectedPressureClassId) => {
      this.createDimension(selectedPressureClassId);
    });

    this.closePanel();
  }

  createDimension(selectedPressureClassId: string): void {
    const createDimensionRequest: CreateDimensionRequest = {
      longSideDimension: this.unitConversionService.convertToSave(
        this.dimensionForm.value.dimension,
        MeasurementType.Length
      ),
      gaugeLabel: this.dimensionForm.value.gauge,
      shape: Shape[this.shape],
      pressureClassId: selectedPressureClassId,
    };

    this.hvacStandardsFacade.createDimension(createDimensionRequest);
  }

  checkEnableAddDimension(): void {
    let dimensionValue = this.dimensionForm.value.dimension;

    this.invalidDimension = false; // Assume the dimension is valid by default

    //Check if the dimension is between min and max depending on the measurement unit
    //Verify the uniqueness againts the other existing dimensions
    if (dimensionValue != null) {
      if (dimensionValue < this.dimensionMin || dimensionValue > this.dimensionMax) {
        this.invalidDimensionText = this.getDimensionRangeValidationMessage(this.dimensionMin, this.dimensionMax);
        this.invalidDimension = true;
      } else if (
        this.existingDimensions.find(
          (dimension) => dimension.shape === this.shape && dimension.longSideDimension === dimensionValue
        )
      ) {
        this.invalidDimensionText = this.getDimensionUnicityValidationMessage();
        this.invalidDimension = true;
      }
    }

    this.isAddDimensionDisabled =
      this.dimensionForm.value.gauge <= 0 || this.dimensionForm.value.dimension == null || this.invalidDimension;
  }

  createFormObject(): FormGroup {
    return this.formBuilder.group({
      dimension: [0, [Validators.min(this.dimensionMin), Validators.max(this.dimensionMax)]],
      gauge: [0, [Validators.min(1)]],
    });
  }

  onKeypressValidator(event: KeyboardEvent) {
    const numbers = /\d/;
    if (event.key.length < 2 && !numbers.test(event.key)) {
      event.preventDefault();
    }

    this.checkEnableAddDimension();
  }

  private getDimensionRangeValidationMessage(minValue: number, maxValue: number): string {
    return this.shape === Shape[Shape.Rectangular]
      ? this.translocoService.translate(`${featureScopeName}.dimensions.validationRangeErrorMessageRectangular`, {
          minValue,
          maxValue,
        })
      : this.translocoService.translate(`${featureScopeName}.dimensions.validationRangeErrorMessageRound`, {
          minValue,
          maxValue,
        });
  }

  private getDimensionUnicityValidationMessage(): string {
    return this.shape === Shape[Shape.Rectangular]
      ? this.translocoService.translate(`${featureScopeName}.dimensions.validationUnicityErrorMessageRectangular`)
      : this.translocoService.translate(`${featureScopeName}.dimensions.validationUnicityErrorMessageRound`);
  }
}
