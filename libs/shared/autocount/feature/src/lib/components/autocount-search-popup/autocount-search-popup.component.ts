import { Component, EventEmitter, Output } from '@angular/core';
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

  searchName = '';
  selectedConfidence = 80;
  private rotationsList: Array<{ value: string; label: string }>;
  selectedRotation: { value: string; label: string };
  rotations = [0];
  customRotationResults = this.rotations.toString();
  customRotationStart = 0;
  customRotationEnd = 90;
  customRotationInterval = 5;
  private url: string;
  private area: PatternSearchArea;

  @Output() editSearchArea = new EventEmitter();

  constructor(private autocountFacade: AutocountFacade, private translocoService: TranslocoService) {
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
    this.onChangeRotation();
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
    const confidence = this.selectedConfidence / 100;
    this.autocountFacade.createPatternSearch({
      x: this.area.patternX,
      y: this.area.patternY,
      width: this.area.patternWidth,
      height: this.area.patternHeight,
      confidence,
      rotations: this.rotations,
      url: this.url,
      name: this.searchName,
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

  formatDegrees(value: number) {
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

  onChangedInterval(): void {
    let temp: Array<number> = [];

    for (let index = this.customRotationStart; index <= this.customRotationEnd; index += this.customRotationInterval) {
      temp.push(index);
    }

    setTimeout(() => {
      this.rotations = temp;
      this.customRotationResults = this.rotations.toString();
    });
  }

  onChangeRotation(): void {
    if (this.selectedRotation.value === this.ORIGINAL_ROTATION) {
      this.rotations = [0];
    } else if (this.selectedRotation.value === this.CARDINAL_ROTATION) {
      this.rotations = [0, 90, 180, 270];
    } else {
      this.onChangedInterval();
    }

    this.customRotationResults = this.rotations.toString();
  }

  private reset() {
    this.searchName = '';
    this.isDisplayedModal = false;
  }
}
