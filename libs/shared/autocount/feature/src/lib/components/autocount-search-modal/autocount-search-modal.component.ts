import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-autocount-search-modal',
  templateUrl: './autocount-search-modal.component.html',
  styleUrls: ['./autocount-search-modal.component.scss'],
})
export class AutoCountSearchModalComponent implements OnInit {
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

  get searchName() {
    return this.formGroup.get('searchName');
  }
  get confidence() {
    return this.formGroup.get('confidence');
  }

  get detailScale() {
    return this.formGroup.get('rotation');
  }

  display() {
    this.isDisplayedModal = true;
  }

  save() {
    this.reset();
  }

  cancel() {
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
