import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TranslocoModule } from '@jsverse/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { SearchResultMatch } from '../../models/drawing-ocr-result';
import { MOCK_DRAWING_OCR_RESULTS } from './mock-drawing-ocr-results';

@Component({
  selector: 'mep-search-text-popup',
  templateUrl: './search-text-popup.component.html',
  styleUrls: ['./search-text-popup.component.scss'],
  imports: [AngularSvgIconModule, FormsModule, TranslocoModule],
})
export class SearchTextPopupComponent {
  readonly isSearchTextVisible = this.sharedGraphicalTakeoffApi.isSearchTextVisible;
  readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');

  readonly searchText = signal('');
  readonly searchResultsTotal = signal<number | null>(null);
  readonly currentResultIndex = signal(1);
  readonly searchResultMatches = signal<SearchResultMatch[]>([]);

  readonly hasSearchBeenPerformed = computed(() => this.searchResultsTotal() !== null);
  readonly hasSearchResults = computed(() => (this.searchResultsTotal() ?? 0) > 0);

  private readonly injector = inject(Injector);

  constructor(private readonly sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi) {
    effect(() => {
      if (this.isSearchTextVisible()) {
        afterNextRender(() => this.focusInput(), { injector: this.injector });
      } else {
        this.searchText.set('');
        this.searchResultsTotal.set(null);
        this.currentResultIndex.set(1);
        this.searchResultMatches.set([]);
      }
    });
  }

  closeSearchTextContainer(): void {
    if (this.isSearchTextVisible()) {
      this.sharedGraphicalTakeoffApi.toggleSearchText();
    }
  }

  clearSearch(): void {
    this.searchText.set('');
    this.searchResultsTotal.set(null);
    this.currentResultIndex.set(1);
    this.searchResultMatches.set([]);
    this.focusInput();
  }

  performSearch(): void {
    if (!this.searchText()) {
      return;
    }

    const query = this.searchText().toLowerCase();
    const matches: SearchResultMatch[] = [];

    for (const drawing of MOCK_DRAWING_OCR_RESULTS) {
      for (const element of drawing.ocrElements ?? []) {
        if (element.text.toLowerCase().includes(query)) {
          matches.push({ drawingId: drawing.drawingId, element });
        }
      }
    }

    this.searchResultMatches.set(matches);
    this.searchResultsTotal.set(matches.length);
    this.currentResultIndex.set(matches.length > 0 ? 1 : 0);
  }

  navigatePrevious(): void {
    if (this.currentResultIndex() > 1) {
      this.currentResultIndex.update((i) => i - 1);
    }
  }

  navigateNext(): void {
    if (this.currentResultIndex() < (this.searchResultsTotal() ?? 0)) {
      this.currentResultIndex.update((i) => i + 1);
    }
  }

  focusInput(): void {
    this.searchInput()?.nativeElement.focus();
  }
}
