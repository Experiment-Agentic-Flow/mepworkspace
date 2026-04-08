import { Component, ElementRef, Injector, afterNextRender, effect, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { TranslocoModule } from '@jsverse/transloco';
import { AngularSvgIconModule } from 'angular-svg-icon';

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
    this.focusInput();
  }

  focusInput(): void {
    this.searchInput()?.nativeElement.focus();
  }
}
