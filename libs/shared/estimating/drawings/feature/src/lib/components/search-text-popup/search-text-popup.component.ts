import {
  Component,
  ElementRef,
  Injector,
  Signal,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { OcrSearchHighlight, SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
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

  private readonly currentDrawingId: Signal<string | undefined>;
  private readonly injector = inject(Injector);

  /** Set to true when a search is aborted (close/clear) to prevent async completions from applying highlights. */
  private searchAborted = false;

  private readonly currentDrawingMatches = computed(() =>
    this.searchResultMatches().filter((m) => m.drawingId === this.currentDrawingId())
  );

  private readonly activeDrawingHighlightIndex = computed(() => {
    const matches = this.currentDrawingMatches();
    if (matches.length === 0) return -1;

    const activeGlobal = this.searchResultMatches()[this.currentResultIndex() - 1];
    if (!activeGlobal || activeGlobal.drawingId !== this.currentDrawingId()) return -1;

    return matches.findIndex((m) => m.element === activeGlobal.element);
  });

  constructor(private readonly sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi) {
    this.currentDrawingId = toSignal(sharedGraphicalTakeoffApi.loadedDrawingId$);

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

    effect(() => {
      if (!this.hasSearchBeenPerformed()) {
        return;
      }

      const highlights: OcrSearchHighlight[] = this.currentDrawingMatches().map((m) => ({
        boundingBox: m.element.boundingBox,
        pageNumber: m.element.pageNumber,
      }));

      this.sharedGraphicalTakeoffApi.highlightOcrSearchResults(highlights, this.activeDrawingHighlightIndex());
    });
  }

  closeSearchTextContainer(): void {
    if (this.isSearchTextVisible()) {
      this.sharedGraphicalTakeoffApi.clearOcrSearchHighlights();
      this.sharedGraphicalTakeoffApi.toggleSearchText();
    }
  }

  clearSearch(): void {
    this.searchAborted = true;
    this.searchText.set('');
    this.searchResultsTotal.set(null);
    this.currentResultIndex.set(1);
    this.searchResultMatches.set([]);
    this.sharedGraphicalTakeoffApi.clearOcrSearchHighlights();
    this.focusInput();
  }

  performSearch(): void {
    if (!this.searchText()) {
      return;
    }

    this.searchAborted = false;
    const query = this.searchText().toLowerCase();
    const matches: SearchResultMatch[] = [];
    // TODO: replace MOCK_DRAWING_OCR_RESULTS with real OCR API call.
    // For now, attribute all mock results to the current loaded drawing so highlights are visible.
    const activeDrawingId = this.currentDrawingId();

    for (const drawing of MOCK_DRAWING_OCR_RESULTS) {
      for (const element of drawing.ocrElements ?? []) {
        if (element.text.toLowerCase().includes(query)) {
          matches.push({ drawingId: activeDrawingId ?? drawing.drawingId, element });
        }
      }
    }

    this.searchResultMatches.set(matches);
    this.searchResultsTotal.set(matches.length);
    this.currentResultIndex.set(matches.length > 0 ? 1 : 0);
  }

  navigatePrevious(): void {
    const total = this.searchResultsTotal() ?? 0;
    if (total === 0) return;
    this.currentResultIndex.update((i) => (i > 1 ? i - 1 : total));
  }

  navigateNext(): void {
    const total = this.searchResultsTotal() ?? 0;
    if (total === 0) return;
    this.currentResultIndex.update((i) => (i < total ? i + 1 : 1));
  }

  focusInput(): void {
    this.searchInput()?.nativeElement.focus();
  }
}
