import { TestBed } from '@angular/core/testing';
import { TranslocoEvents, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';

import { PriceFileProcessingTranslocoLoadService } from './price-file-processing-transloco-load.service';
import { featureScopeName } from './transloco.scope';

describe('PriceFileProcessingTranslocoLoadService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [PriceFileProcessingTranslocoLoadService],
    });
  });

  it('should be created', () => {
    const priceFileProcessingTranslocoLoadService = TestBed.inject(PriceFileProcessingTranslocoLoadService);
    expect(priceFileProcessingTranslocoLoadService).toBeTruthy();
  });

  describe('Translation Loaded', () => {
    it('should return translation is loaded if available translation container price file processing feature scope name', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'selectTranslation').and.returnValue(
        of(<any>{
          'priceFileProcessing.processedOn': 'Proccesed On',
        })
      );

      const priceFileProcessingTranslocoLoadService = TestBed.inject(PriceFileProcessingTranslocoLoadService);
      const emits: any[] = [];
      priceFileProcessingTranslocoLoadService.isTranslationLoaded$.subscribe((loaded) => emits.push(loaded));

      expect(emits[0]).toBeTruthy();
    });

    it('should return translation is loaded if price file feature processing scope is loaded successfully', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'selectTranslation').and.returnValue(
        of({ type: 'translationLoadSuccess', payload: { scope: featureScopeName } })
        );
      translocoService.events$ = of(<TranslocoEvents>{
        type: 'translationLoadSuccess',
        payload: { scope: featureScopeName },
      });

      const priceFileProcessingTranslocoLoadService = TestBed.inject(PriceFileProcessingTranslocoLoadService);
      const emits: any[] = [];
      priceFileProcessingTranslocoLoadService.isTranslationLoaded$.subscribe((loaded) => emits.push(loaded));

      expect(emits[0]).toBeTruthy();
    });
  });
});
