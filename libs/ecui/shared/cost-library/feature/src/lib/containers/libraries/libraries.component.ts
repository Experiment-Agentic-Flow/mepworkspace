import { Component, OnInit, ChangeDetectorRef, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { TitleBarMode, TitleBarService } from '@hcworkspace/ecui/ui-common';
import { TranslationLanguageChanged } from '@hcworkspace/ecui/utils-common';
import { TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'twineworkspace-libraries',
  templateUrl: './libraries.component.html',
  styleUrls: ['./libraries.component.scss'],
  host: { class: 'h-100' },
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LibrariesComponent implements OnInit, OnDestroy {
  showLoader: boolean = false;
  showTitleInTitleBar = true;
  private translationLanguageChanged: TranslationLanguageChanged;

  constructor(
    private cdr: ChangeDetectorRef,
    private titleBarService: TitleBarService,
    private translation: TranslocoService
  ) {
    this.setupTitleBarItem();
    this.translationLanguageChanged = new TranslationLanguageChanged(translation, () => this.languageChanged());
  }

  loaderStatusChanged(event: { showLoader: boolean }) {
    this.showLoader = event.showLoader;
  }

  setupTitleBarItem() {
    if (this.showTitleInTitleBar) {
      const title = this.translation.translate('libraries.title');
      this.titleBarService.titleBarMode = TitleBarMode.Name;
      this.titleBarService.setTitleBarItem({ name: title, id: '' });
    }
  }

  languageChanged() {
    this.setupTitleBarItem();
  }

  ngOnInit() {
    this.cdr.detectChanges();
    this.showLoader = true;
  }

  ngOnDestroy() {
    this.translationLanguageChanged.destroy();
    this.titleBarService.clear();
  }
}
