import { TestBed } from '@angular/core/testing';
import { TranslocoEvents, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';

import { OrdersTranslocoLoadService } from './orders-transloco-load.service';
import { featureScopeName } from './transloco.scope';

describe('OrdersTranslocoLoadService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [OrdersTranslocoLoadService],
    });
  });

  it('should be created', () => {
    const ordersTranslocoLoadService = TestBed.inject(OrdersTranslocoLoadService);
    expect(ordersTranslocoLoadService).toBeTruthy();
  });

  describe('Translation Loaded', () => {
    it('should return translation is loaded if available translation container orders feature scope name', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'selectTranslation').and.returnValue(
        of(<any>{
          'orders.ordering': 'ordering',
        })
      );

      const ordersTranslocoLoadService = TestBed.inject(OrdersTranslocoLoadService);
      const emits = [];
      ordersTranslocoLoadService.isTranslationLoaded$.subscribe((loaded) => emits.push(loaded));

      expect(emits[0]).toBeTruthy();
    });

    it('should return translation is loaded if orders feature scope is loaded successfully', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'selectTranslation').and.returnValue(
        of(<any>{
          bomlist: 'bomlist',
        })
      );
      translocoService.events$ = of(<TranslocoEvents>{
        type: 'translationLoadSuccess',
        payload: { scope: featureScopeName },
      });

      const ordersTranslocoLoadService = TestBed.inject(OrdersTranslocoLoadService);
      const emits = [];
      ordersTranslocoLoadService.isTranslationLoaded$.subscribe((loaded) => emits.push(loaded));

      expect(emits[0]).toBeTruthy();
    });
  });
});
