import { Component, EventEmitter, Inject, OnDestroy, Output } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  PatternSearchArea,
  RepeatSearchOptions,
  RepeatSearchSource,
  SearchResult,
  SecondarySearchArea,
} from '@hcworkspace/shared/estimating/autocount/model';
import { ProviderScope, TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import isEqual from 'lodash/isEqual';
import { Subject } from 'rxjs';
import { debounceTime, takeUntil } from 'rxjs/operators';
import { AutocountImageService } from '../../application-services/autocount-image.service';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-autocount-search-popup',
  templateUrl: './autocount-search-popup.component.html',
  styleUrls: ['./autocount-search-popup.component.scss'],
})
export class AutoCountSearchPopupComponent implements OnDestroy {
  autoSelectNameInput = false;

  private readonly ORIGINAL_ROTATION = 'original';
  readonly CUSTOM_ROTATION = 'custom';
  private readonly CARDINAL_ROTATION = '90';
  private readonly ORIGINAL_ROTATION_VALUES = [0];
  private readonly CARDINAL_ROTATION_VALUES = [0, 90, 180, 270];

  searchName = '';
  selectedConfidence = 80;
  rotationsList: Array<{ value: string; label: string }>;
  selectedRotation: { value: string; label: string };
  rotations = [0];
  customRotationResults = this.rotations.toString();
  customRotationStart = 0;
  customRotationEnd = 90;
  customRotationInterval = 5;
  private url: string;
  private area: PatternSearchArea;
  imgDataURL: string;
  private unsubscribe$ = new Subject<void>();
  drawingRotation = 0;
  searchInWorkspace = false;
  showSearchInWorkspace = false;
  isEditSearch = false;
  searchId: string;

  @Output() editSearchArea = new EventEmitter<SecondarySearchArea>();
  @Output() close = new EventEmitter<void>();
  private rotationChangeSubject = new Subject<void>();

  constructor(
    private autocountFacade: AutocountFacade,
    private translocoService: TranslocoService,
    private autocountImageService: AutocountImageService,
    @Inject(TRANSLOCO_SCOPE) private scopes: ProviderScope[]
  ) {
    const translationScope = this.scopes.find((x) => x.scope === featureScopeName);
    const KEY_FROM_TRANSLATION_FILE = 'search';

    this.translocoService
      .selectTranslate(KEY_FROM_TRANSLATION_FILE, {}, translationScope)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.autocountFacade.setTranslationLoaded(true);
      });

    this.autocountFacade.isTranslationLoaded$.pipe(takeUntil(this.unsubscribe$)).subscribe((isTranslationLoaded) => {
      if (isTranslationLoaded) {
        this.initializeRotations();
      }
    });

    this.rotationChangeSubject.pipe(debounceTime(300), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.updateRotations();
    });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
    this.rotationChangeSubject.complete();
  }

  private initializeRotations() {
    this.rotationsList = [
      {
        value: this.ORIGINAL_ROTATION,
        label: this.translocoService.translate(`${featureScopeName}.search.originalRotation`),
      },
      {
        value: this.CARDINAL_ROTATION,
        label: this.translocoService.translate(`${featureScopeName}.search.cardinalRotations`),
      },
      {
        value: this.CUSTOM_ROTATION,
        label: this.translocoService.translate(`${featureScopeName}.search.customRotations`),
      },
    ];
    this.selectedRotation = this.rotationsList[0];
    this.onChangeRotation();
  }

  isSecondary() {
    return Boolean(this.area?.secondarySearchArea);
  }

  init(url: string, area: PatternSearchArea, rotation: number, searchResult?: SearchResult) {
    this.url = url;
    this.area = area;
    this.searchInWorkspace = this.area.points && this.area.points.length > 0;
    this.showSearchInWorkspace = !this.isSecondary() && this.searchInWorkspace;
    this.drawingRotation = rotation;
    this.isEditSearch = Boolean(searchResult);
    this.searchId = searchResult?.searchId;
    if (searchResult) {
      this.searchName = searchResult.name;
      this.rotations = searchResult.rotations;
      this.setSelectedRotation(searchResult.rotations);
      this.selectedConfidence = searchResult.confidence * 100;
    }
    return this.autocountImageService.getCroppedImageDataURLs([area], url, 0, rotation).then((item) => {
      this.imgDataURL = item[0];
    });
  }

  selectNameInput() {
    this.autoSelectNameInput = true;
  }

  search() {
    if (this.isEditSearch) {
      this.rerunSearch();
    } else {
      this.createPatternSearch();
    }

    this.reset();
  }

  isSearchDisabled() {
    return this.rotations.length === 0;
  }

  private rerunSearch(): void {
    const options: RepeatSearchOptions = {
      minimumConfidence: this.selectedConfidence / 100,
      rotations: this.rotations,
      useExistingSubRegion: true,
    };
    const repeatSearchSource: RepeatSearchSource = {
      searchId: this.searchId,
      name: this.searchName,
    };
    this.autocountFacade.rerunSearch(repeatSearchSource, this.url, options);
  }

  private createPatternSearch() {
    const confidence = this.selectedConfidence / 100;
    const delta = Math.max(this.area.secondarySearchArea?.height ?? 0, this.area.secondarySearchArea?.width ?? 0, 50);
    this.autocountFacade.createPatternSearch({
      searchId: this.area.secondarySearchArea?.searchId,
      x: this.area.patternX,
      y: this.area.patternY,
      width: this.area.patternWidth,
      height: this.area.patternHeight,
      confidence,
      rotations: this.rotations,
      url: this.url,
      name: this.searchName,
      points: this.searchInWorkspace && this.showSearchInWorkspace ? this.area.points : undefined,
      delta,
    });
  }

  cancel() {
    this.onClose();
  }

  editSelection() {
    this.reset();
    this.editSearchArea.emit(this.area?.secondarySearchArea);
  }

  formatConfidence(value: number) {
    return value + '%';
  }

  formatDegrees(value: number) {
    return value + '°';
  }

  formatRangeSliderLabel = (value: number) => {
    if (value === 0) {
      return this.translocoService.translate(`${featureScopeName}.search.customRotationStartLabel`);
    }

    if (value === 360) {
      return this.translocoService.translate(`${featureScopeName}.search.customRotationEndLabel`);
    }

    return value + '';
  };

  onChangedSelectedConfidence(value: number): void {
    this.selectedConfidence = value;
  }

  onChangedCustomRotationInterval(value: number): void {
    this.customRotationInterval = +value;
    this.rotationChangeSubject.next();
  }

  onChangedCustomRotationStart(value: number): void {
    this.customRotationStart = +value;
    this.rotationChangeSubject.next();
  }

  onChangedCustomRotationEnd(value: number): void {
    this.customRotationEnd = +value;
    this.rotationChangeSubject.next();
  }

  onChangedInterval(): void {
    this.rotationChangeSubject.next();
  }

  private updateRotations(): void {
    const temp: number[] = [];

    for (let index = this.customRotationStart; index <= this.customRotationEnd; index += this.customRotationInterval) {
      temp.push(index);
    }

    this.rotations = temp;
    this.customRotationResults = this.rotations.toString();
  }

  private setSelectedRotation(rotations: number[]): void {
    if (isEqual(rotations, this.ORIGINAL_ROTATION_VALUES)) {
      this.selectedRotation = this.rotationsList[0];
    } else if (isEqual(rotations, this.CARDINAL_ROTATION_VALUES)) {
      this.selectedRotation = this.rotationsList[1];
    } else {
      this.selectedRotation = this.rotationsList[2];
      this.customRotationStart = this.rotations[0];
      this.customRotationEnd = this.rotations[this.rotations.length - 1];
      this.customRotationInterval = this.rotations[1] - this.rotations[0];
    }
    this.customRotationResults = this.rotations.toString();
  }

  onChangeRotation(): void {
    if (this.selectedRotation.value === this.ORIGINAL_ROTATION) {
      this.rotations = this.ORIGINAL_ROTATION_VALUES;
    } else if (this.selectedRotation.value === this.CARDINAL_ROTATION) {
      this.rotations = this.CARDINAL_ROTATION_VALUES;
    } else {
      this.onChangedInterval();
    }

    this.customRotationResults = this.rotations.toString();
  }

  private onClose() {
    this.reset();
    this.close.emit();
  }

  private reset() {
    this.autoSelectNameInput = false;
    this.searchName = '';
    this.imgDataURL = '';
  }
}
