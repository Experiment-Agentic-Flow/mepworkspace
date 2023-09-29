import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { CreateDimensionRequest, Dimension } from '@hcworkspace/shared/hvac/standards/model';
import { take } from 'rxjs/operators';
import { MeasurementType, UnitConversionService } from '../../../services/unit-conversion.service';
import { StateService } from '@hcworkspace/shared/hvac/hvac-settings/feature';

@Component({
  selector: 'mep-hvac-dimension-panel',
  templateUrl: './dimension-panel.component.html',
  styleUrls: ['./dimension-panel.component.scss'],
})
export class DimensionPanelComponent implements OnInit {
  @Input() shape: string;
  @Input() existingDimensions: Dimension[];

  @Output() openPanelEvent = new EventEmitter();
  @Output() closePanelEvent = new EventEmitter();

  public isMetric = true;
  public dimensionMin;
  public dimensionMax;

  //Metric
  readonly dimensionMetricMin = 25;
  readonly dimensionMetricMax = 9999;

  //Imperial
  readonly dimensionImperialMin = 1;
  readonly dimensionImperialMax = 393;

  dimensionForm: FormGroup;
  isAddDimensionDisabled = true;
  invalidDimension = false;
  invalidDimensionText = '';
  invalidDimensionValue;
  isDimensionsPanelVisible = false;
  gaugeList = [...Array(50).keys()].map((num) => num + 1);

  constructor(private formBuilder: FormBuilder, private unitConversionService: UnitConversionService,
    readonly hvacStandardsFacade: HvacStandardsFacade, readonly stateService: StateService) {

    this.stateService.userSettings$.subscribe((userSettings) => {
      this.isMetric = userSettings['measurementUnit'] === 'MetricScale';

      this.dimensionMin = this.isMetric ? this.dimensionMetricMin : this.dimensionImperialMin
      this.dimensionMax = this.isMetric ? this.dimensionMetricMax : this.dimensionImperialMax
    });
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
    this.hvacStandardsFacade.selectedPressureClassId$
      .pipe(take(1))
      .subscribe((selectedPressureClassId) => {
        this.createDimension(selectedPressureClassId);
      });

    this.closePanel();
  }

  createDimension(selectedPressureClassId: string): void {
    const createDimensionRequest: CreateDimensionRequest = {
      longSideDimension: this.unitConversionService.convertToSave(this.dimensionForm.value.dimension, MeasurementType.Length),
      gaugeLabel: this.dimensionForm.value.gauge,
      shape: this.shape,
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
      if (dimensionValue < this.dimensionMin) {
        this.invalidDimensionText = 'belowMin';
        this.invalidDimensionValue = this.dimensionMin;
        this.invalidDimension = true;
      } else if (dimensionValue > this.dimensionMax) {
        this.invalidDimensionText = 'exceedsMax';
        this.invalidDimensionValue = this.dimensionMax;
        this.invalidDimension = true;
      } else if (this.existingDimensions?.some((dimension) => dimension.longSideDimension ===
          this.unitConversionService.convertToSave(dimensionValue))) {
        this.invalidDimensionText = 'unique';
        this.invalidDimension = true;
      }
    }

    this.isAddDimensionDisabled = !(
      this.dimensionForm.value.gauge > 0 &&
      !this.invalidDimension &&
      this.dimensionForm.valid 
    );
  }

  createFormObject(): FormGroup {
    return this.formBuilder.group(
      {
        dimension: [0, [Validators.min(this.dimensionMin), Validators.max(this.dimensionMax)]],
        gauge: [0, [Validators.min(1)]]
      }
    );
  }

  onKeypressValidator(event: KeyboardEvent) {
    const numbers = /[0-9]/;
    if (event.key.length < 2 && !numbers.test(event.key)) {
      event.preventDefault();
    }

    this.checkEnableAddDimension();
  }
}