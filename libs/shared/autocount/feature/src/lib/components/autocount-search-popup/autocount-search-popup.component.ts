import { Component, OnInit, EventEmitter, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-autocount-search-popup',
  templateUrl: './autocount-search-popup.component.html',
  styleUrls: ['./autocount-search-popup.component.scss'],
})
export class AutoCountSearchPopupComponent implements OnInit {
  private readonly ORIGINAL_ROTATION = 'original';
  private readonly CUSTOM_ROTATION = 'custom';
  private readonly CARDINAL_ROTATION = '90';

  isDisplayedModal = false;
  formGroup: FormGroup;
  selectedConfidence = 80;
  rotationsList: Array<{ value: string; label: string }>;
  selectedRotation: { value: string; label: string };
  customRotationResults = '';
  customRotationStart = 0;
  customRotationEnd = 90;
  customRotationInterval = 5;

  @Output() autoCountLaunchSearch = new EventEmitter();

  constructor(private formBuilder: FormBuilder, private translocoService: TranslocoService) {
    this.rotationsList = [
      {
        value: this.ORIGINAL_ROTATION,
        label: this.translocoService.translate('graphicalTakeoff.autoCountSearch.originalRotation'),
      },
      {
        value: this.CARDINAL_ROTATION,
        label: this.translocoService.translate('graphicalTakeoff.autoCountSearch.cardinalRotations'),
      },
      {
        value: this.CUSTOM_ROTATION,
        label: this.translocoService.translate('graphicalTakeoff.autoCountSearch.customRotations'),
      },
    ];
    this.selectedRotation = this.rotationsList[0];

    this.formGroup = formBuilder.group({
      searchName: '',
      confidence: this.selectedConfidence,
      rotation: [this.selectedRotation, [Validators.required]],
    });
  }

  ngOnInit(): void {}

  display() {
    this.isDisplayedModal = true;
  }

  search() {
    this.reset();
  }

  cancel() {
    this.reset();
  }

  editSelection() {
    this.autoCountLaunchSearch.emit();
    this.reset();
  }

  formatConfidence(value: number) {
    return value + '%';
  }

  formatDegrease(value: number) {
    return value + '°';
  }

  formatRangeSliderLabel = (value: number) => {
    if (value === 0) {
      return this.translocoService.translate('graphicalTakeoff.autoCountSearch.customRotationStartLabel');
    }

    if (value === 360) {
      return this.translocoService.translate('graphicalTakeoff.autoCountSearch.customRotationEndLabel');
    }

    return value + '';
  };

  private reset() {
    this.isDisplayedModal = false;
  }
}
