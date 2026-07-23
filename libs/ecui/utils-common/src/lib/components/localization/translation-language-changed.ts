import { DestroyRef } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { TranslocoEvents, TranslocoService } from '@jsverse/transloco';

// this is a class to simplify subscribing to language changes.
// simply create a new TranslationLanguageChanged in your constructor, passing in the
// TranslocoService and a callback function.  Your function will be called when language change happens.
// when you are done (for example, on ngOnDestroy()) call the destroy() method to unsubscribe
//
// Note that the languageChanged() callback has an optional argument which allows, if you so desired, to distinguish
// between simply a langChanges$ language change (undefined arg) vs a events$ language load event (LoadedEvent arg).
// You have to decide if you will want to distinguish between theses two events.  It appears that when you
// first invoke a language change via the UI, the langChanges$ event happens first, and if the language has not already
// been loaded, this will be followed by a events$ LoadedEvent which indicates the language has loaded.  The next time you
// switch to that language, the langChanges$ will happen but the events$ LoadedEvent will not happen, because the load does
// not need to happen again.

export class TranslationLanguageChanged {
  private unsubscribe = new Subject<void>();

  constructor(
    private translation: TranslocoService,
    private languageChanged: (event?: TranslocoEvents) => void,
    private destroyRef: DestroyRef = undefined
  ) {
    const unsubscribeOperator = this.destroyRef ? takeUntilDestroyed(this.destroyRef) : takeUntil(this.unsubscribe);

    if (this.translation.langChanges$) {
      this.translation.langChanges$.pipe(unsubscribeOperator).subscribe(() => {
        if (this.languageChanged) {
          this.languageChanged();
        }
      });
    }

    if (this.translation.events$) {
      this.translation.events$
        .pipe(filter((e) => e.type === 'translationLoadSuccess'))
        .pipe(unsubscribeOperator)
        .subscribe((e: TranslocoEvents) => {
          this.translationEvent(e);
        });
    }
  }

  public translationEvent(e: TranslocoEvents) {
    const scope = e.payload?.scope ?? '';
    if (!this.isNonEstConScope(scope)) {
      if (this.languageChanged) {
        this.languageChanged(e);
      }
    }
  }

  public isNonEstConScope(scope: string) {
    const scopes = [
      'sharedAnnotations',
      'mepDialog',
      'mepToolbar',
      'mepGrid',
      'projectFilesFeature',
      'drawingsFeature',
      'stylesFeature',
      'layersFeature',
    ];
    return scopes.includes(scope);
  }

  public destroy() {
    if (this.unsubscribe) {
      this.unsubscribe.next();
      this.unsubscribe.complete();
      this.unsubscribe = undefined;
    }
  }
}
