import { Component, EventEmitter, Output } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AutocountFacade } from '@hcworkspace/shared/autocount/data-access';
import { PatternSearchArea } from '@hcworkspace/shared/autocount/model';
import { TranslocoService } from '@ngneat/transloco';

@Component({
  selector: 'mep-autocount-search-popup',
  templateUrl: './autocount-search-popup.component.html',
  styleUrls: ['./autocount-search-popup.component.scss'],
})
export class AutoCountSearchPopupComponent {
  private readonly ORIGINAL_ROTATION = 'original';
  private readonly CUSTOM_ROTATION = 'custom';
  private readonly CARDINAL_ROTATION = '90';

  isDisplayedModal = false;

  formGroup: FormGroup;
  get searchName() {
    return this.formGroup.get('searchName');
  }
  selectedConfidence = 80;
  rotationsList: Array<{ value: string; label: string }>;
  selectedRotation: { value: string; label: string };
  customRotationResults = '';
  customRotationStart = 0;
  customRotationEnd = 90;
  customRotationInterval = 5;
  private url: string;
  private area: PatternSearchArea;

  @Output() editSearchArea = new EventEmitter();

  constructor(
    formBuilder: FormBuilder,
    private autocountFacade: AutocountFacade,
    private translocoService: TranslocoService
  ) {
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
      rotation: [this.selectedRotation, [Validators.required]],
    });
  }

  display(url: string, area: PatternSearchArea) {
    this.url = url;
    this.area = area;
    this.isDisplayedModal = true;
  }

  search() {
    this.createPatternSearch();
    this.reset();
  }

  private createPatternSearch() {
    const name = this.searchName.value;
    const confidence = this.selectedConfidence / 100;
    this.autocountFacade.createPatternSearch({
      x: this.area.patternX,
      y: this.area.patternY,
      width: parseInt(`${this.area.patternWidth}`),
      height: parseInt(`${this.area.patternHeight}`),
      confidence,
      rotations: [0 /*, 90*/], //TODO: use rotation from inputs
      url: this.url,
      delta: 50, //TODO: do I need to give this from here?
      name,
    });
  }

  cancel() {
    this.reset();
  }

  editSelection() {
    this.editSearchArea.emit();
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
    this.url = null;
    this.area = null;
    this.searchName.setValue('');
    this.isDisplayedModal = false;
  }
}
