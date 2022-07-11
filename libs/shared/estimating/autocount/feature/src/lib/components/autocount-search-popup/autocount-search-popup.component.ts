import { Component, EventEmitter, OnDestroy, Output } from '@angular/core';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  PatternSearchArea,
  RepeatSearchOptions,
  SearchResult,
  SecondarySearchArea,
} from '@hcworkspace/shared/estimating/autocount/model';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, Subject } from 'rxjs';
import { filter, take, takeUntil } from 'rxjs/operators';
import { CropImageService } from '../../application-services/crop-image.service';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-autocount-search-popup',
  templateUrl: './autocount-search-popup.component.html',
  styleUrls: ['./autocount-search-popup.component.scss'],
})
export class AutoCountSearchPopupComponent implements OnDestroy {
  private readonly ORIGINAL_ROTATION = 'original';
  private readonly CUSTOM_ROTATION = 'custom';
  private readonly CARDINAL_ROTATION = '90';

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
  imgDataURL: string;
  private unsubscribe$ = new Subject();
  drawingRotation = 0;
  searchInWorkspace = false;
  showSearchInWorkspace = false;
  isEditSearch = false;
  searchId: string;
  //private searchResult: SearchResult;

  @Output() editSearchArea = new EventEmitter<SecondarySearchArea>();
  /** May emit parent search id of cancelled secondary search. */
  @Output() close = new EventEmitter<string>();

  constructor(
    private autocountFacade: AutocountFacade,
    private translocoService: TranslocoService,
    private cropImageService: CropImageService
  ) {
    this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === featureScopeName),
        take(1)
      )
      .subscribe(() => {
        this.autocountFacade.setTranslationLoaded(true);
      });

    this.autocountFacade.isTranslationLoaded$.pipe(takeUntil(this.unsubscribe$)).subscribe((isTranslationLoaded) => {
      if (isTranslationLoaded) {
        this.initializeRotations();
      }
    });

    // combineLatest([this.autocountFacade.activeDrawingSearches$, this.autocountFacade.selectedSearchId$])
    //   .pipe(takeUntil(this.unsubscribe$))
    //   .subscribe(([searchResults, selectedSearchId]) => {
    //     if (searchResults) {
    //       const searchIdex = searchResults.findIndex((item) => item.searchId === selectedSearchId);
    //       this.searchResult = searchIdex === -1 ? null : searchResults[searchIdex];
    //       this.searchName = this.searchResult?.name;
    //       if (this.searchResult) {
    //         this.rotations = this.searchResult.rotations;
    //         this.setSelectedRotation(this.searchResult.rotations);
    //         this.selectedConfidence = this.searchResult.confidence * 100;
    //       }
    //     }
    //   });
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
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
    this.isEditSearch = !!searchResult;
    this.searchId = searchResult?.searchId;
    if (searchResult) {
      this.searchName = searchResult.name;
      this.rotations = searchResult.rotations;
      this.setSelectedRotation(searchResult.rotations);
      this.selectedConfidence = searchResult.confidence * 100;
    }
    return this.cropImageService.getDataUrls([area], url, 0, rotation).then((item) => {
      this.imgDataURL = item[0];
    });
  }

  search() {
    if (this.isEditSearch) {
      this.rerunSearch();
    } else {
      this.createPatternSearch();
    }

    this.onClose();
  }

  private rerunSearch(): void {
    const options: RepeatSearchOptions = {
      minimumConfidence: this.selectedConfidence / 100,
      rotations: this.rotations,
      useExistingSubRegion: true,
      name: this.searchName,
    };
    this.autocountFacade.rerunSearch(this.searchId, this.url, options);
  }

  private createPatternSearch(): void {
    const confidence = this.selectedConfidence / 100;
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
    });
  }

  cancel() {
    this.onClose(this.searchId || this.area?.secondarySearchArea?.searchId);
  }

  editSelection() {
    this.onClose();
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

  private setSelectedRotation(rotations: number[]): void {
    if (this.isEqual(rotations, [0])) {
      this.selectedRotation = this.rotationsList[0];
    } else if (this.isEqual(rotations, [0, 90, 180, 270])) {
      this.selectedRotation = this.rotationsList[1];
    } else {
      this.selectedRotation = this.rotationsList[2];
      this.customRotationStart = this.rotations[0];
      this.customRotationEnd = this.rotations[this.rotations.length - 1];
      this.customRotationInterval = this.rotations[1] - this.rotations[0];
    }
    this.customRotationResults = this.rotations.toString();
  }

  private isEqual(array1: number[], array2: number[]) {
    return array1.length === array2.length && array1.every((value, index) => value === array2[index]);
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

  private onClose(parentSearchId?: string) {
    this.reset();
    this.close.emit(parentSearchId);
  }

  private reset() {
    this.searchName = '';
    this.imgDataURL = '';
  }
}
