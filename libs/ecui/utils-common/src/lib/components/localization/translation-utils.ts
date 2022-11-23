import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { TranslocoEvents, TranslocoService } from '@ngneat/transloco';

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

  constructor(private translation: TranslocoService, private languageChanged: (event?: TranslocoEvents) => void) {
  
    this.translation.langChanges$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      if (this.languageChanged)
        this.languageChanged();
    });

    this.translation.events$
      .pipe(filter(e => e.type === 'translationLoadSuccess'))
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((e) => {
        if (this.languageChanged)
          this.languageChanged(e);
      });
  }

  public destroy() {
    if (this.unsubscribe) {
      this.unsubscribe.next();
      this.unsubscribe.complete();
      this.unsubscribe = undefined;
    }
  }

}

export class TranslationUtils {
   static compareLanguages(lang1: {key: string, value: object}, lang2: {key: string, value: object}) {
    let lang1Keys = Object.keys(lang1.value).sort((a,b) => a < b ? -1 : (a > b ? 1 : 0));
    const lang1Name = lang1.key
    const lang2Name = lang2.key
    const prefix = lang2Name + " - ";

    lang1Keys.forEach(key => {
        const lang1Value = lang1.value[key];
        const lang2Value = lang2.value[key];
        const outNames = "<" + lang1Name + ">/<" + lang2Name + ">";
        if (lang1Value && !lang2Value) {
          console.log(  "Translation file error: " + outNames + " - transloco key '" + key + "' is not in other language");
        } else if (lang1Value == lang2Value) {
          console.log("Translation file warning: " + outNames + " transloco key '" + key + "' has identical value ('" + lang2Value + "'). This might be OK");
        } else if (lang2Value.startsWith(prefix)) {
          let clipped = lang2Value.substr(prefix.length);
          if (clipped != lang1Value)
            console.log("Translation file warning: " + outNames + " transloco key '" + key + "' has diff lang-dash-prefixed value ('" + lang2Value + "'). This might be OK");
        }
    });
  }
}
