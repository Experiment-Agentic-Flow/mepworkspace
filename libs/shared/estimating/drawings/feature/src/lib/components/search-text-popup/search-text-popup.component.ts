import { Component, ElementRef, Injector, afterNextRender, computed, effect, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TranslocoModule } from '@jsverse/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';

const MOCK_RESULTS_COUNT = 12;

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

  readonly hasSearchBeenPerformed = computed(() => this.searchResultsTotal() !== null);
  readonly hasSearchResults = computed(() => (this.searchResultsTotal() ?? 0) > 0);

  private readonly injector = inject(Injector);

  constructor(private readonly sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi) {
    effect(() => {
      if (this.isSearchTextVisible()) {
        afterNextRender(() => this.focusInput(), { injector: this.injector });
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
    this.focusInput();
  }

  performSearch(): void {
    if (!this.searchText()) {
      return;
    }
    this.searchResultsTotal.set(MOCK_RESULTS_COUNT);
    this.currentResultIndex.set(MOCK_RESULTS_COUNT > 0 ? 1 : 0);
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
