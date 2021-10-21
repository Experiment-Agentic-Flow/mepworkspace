import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-autocount-search-modal',
  templateUrl: './autocount-search-modal.component.html',
  styleUrls: ['./autocount-search-modal.component.scss'],
})
export class AutocountSearchModalComponent implements OnInit {
  private readonly ORIGINAL_ROTATION = 'original';
  private readonly CUSTOM_ROTATION = 'custom';
  private readonly CARDINAL_ROTATION = '90';

  isDisplayedModal = false;
  formGroup: FormGroup;
  defaultConfidence = 80;
  rotationsList: Array<{ value: string; label: string }>;
  selectedRotation: { value: string; label: string };
  customRotationResult: string;
  customRotationStart: number = 0;
  customRotationEnd: number = 90;
  customRotationInterval: number = 5;

  constructor(private formBuilder: FormBuilder, private translocoService: TranslocoService) {
    this.rotationsList = [
      {
        value: this.ORIGINAL_ROTATION,
        label: 'Original Rotations', // TODO add translations
      },
      {
        value: this.CARDINAL_ROTATION,
        label: '90° Rotations',
      },
      {
        value: this.CUSTOM_ROTATION,
        label: 'Custom Rotations',
      },
    ];
    this.selectedRotation = this.rotationsList[0];

    this.formGroup = formBuilder.group({
      searchName: '',
      confidence: this.defaultConfidence,
      rotation: this.selectedRotation,
    });
  }

  ngOnInit(): void {}

  get searchName() {
    return this.formGroup.get('searchName');
  }
  get confidence() {
    return this.formGroup.get('confidence');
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

  private reset() {
    this.isDisplayedModal = false;
  }
}
