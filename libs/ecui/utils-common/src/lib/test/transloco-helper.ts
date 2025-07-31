import { TranslocoService } from '@jsverse/transloco';
import { of } from 'rxjs';

export class TranslocoHelper {
    static serviceStub: TranslocoService = <any>{
      translate() { return '' },
      getActiveLang() {
        return '';
      },
      config: {
        availableLangs: ['ro-ro'],
        defaultLang: 'ro-ro',
        reRenderOnLangChange: false
      },
      langChanges$: of({}),
      events$: of({})
    };
  
    static provide() {
      return { provide: TranslocoService, useFactory: () => TranslocoHelper.serviceStub };
    }
}