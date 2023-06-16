import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HvacStandardsFacade } from '@hcworkspace/shared/hvac/standards/data-access';
import { CreateDimensionRequest } from '@hcworkspace/shared/hvac/standards/model';
import { take } from 'rxjs/operators';

@Component({
  selector: 'mep-hvac-dimension-panel',
  templateUrl: './dimension-panel.component.html',
  styleUrls: ['./dimension-panel.component.scss'],
})
export class DimensionPanelComponent implements OnInit {
  @Input() shape: string;

  @Output() openPanelEvent = new EventEmitter();
  @Output() closePanelEvent = new EventEmitter();
  @Output() createDimensionEvent = new EventEmitter();

  dimensionForm: FormGroup;
  isAddDimensionDisabled = true;
  isDimensionsPanelVisible = false;
  gaugeList = [...Array(40).keys()].map((num) => num + 1);

  constructor(private formBuilder: FormBuilder,
    private readonly hvacStandardsFacade: HvacStandardsFacade,
  ) { }

  ngOnInit(): void {
    this.dimensionForm = new FormGroup({});
    this.dimensionForm = this.createFormObject();
  }

  openPanel(): void {
    this.dimensionForm.reset();
    this.isAddDimensionDisabled = true;
    this.isDimensionsPanelVisible = true;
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
      dimension: this.dimensionForm.value.dimension,
      gauge: this.dimensionForm.value.gauge,
      shape: this.shape,
      pressureClassId: selectedPressureClassId,
    };

    this.hvacStandardsFacade.createDimension(createDimensionRequest);
    this.createDimensionEvent.emit();
  }

  checkEnableAddDimension(): void {
    this.isAddDimensionDisabled = !(
      this.dimensionForm.value.gauge > 0 &&
      this.dimensionForm.value.dimension > 0 &&
      this.dimensionForm.valid
    );
  }

  createFormObject(): FormGroup {
    return this.formBuilder.group(
      {
        dimension: [0, [Validators.min(1), Validators.max(1000)]],
        gauge: [0, [Validators.min(1)]]
      }
    );
  }

  onDimensionKeypress(event: KeyboardEvent) {
    const numbers = /[0-9]/;
    if (event.key.length < 2 && !numbers.test(event.key)) {
      event.preventDefault();
    }

    this.checkEnableAddDimension();
  }

  onDimensionChanged() {
    if (this.dimensionForm.value.dimension > 1000) {
      this.dimensionForm.patchValue({ dimension: 1000 });
    }

    this.checkEnableAddDimension();
  }
}
