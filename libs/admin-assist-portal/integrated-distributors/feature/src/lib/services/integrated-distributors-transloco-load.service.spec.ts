import { TestBed } from '@angular/core/testing';
import { TranslocoEvents, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { IntegratedDistributorsTranslocoLoadService } from './integrated-distributors-transloco-load.service';
import { featureScopeName } from '../transloco.scope';
import { of } from 'rxjs';

describe('IntegratedDistributorsTranslocoLoadService', () => {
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
      providers: [IntegratedDistributorsTranslocoLoadService],
    });
  });

  it('should be created', () => {
    const integratedDistributorsTranslocoLoadService = TestBed.inject(IntegratedDistributorsTranslocoLoadService);
    expect(integratedDistributorsTranslocoLoadService).toBeTruthy();
  });

  describe('Translation Loaded', () => {
    it('should return translation is loaded if available translation container manage contractors feature scope name', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'selectTranslation').mockReturnValue(
        of(<any>{
          'integratedDistributors.title': 'Integrated Distributors',
        })
      );

      const integratedDistributorsTranslocoLoadService = TestBed.inject(IntegratedDistributorsTranslocoLoadService);
      const emits: any[] = [];
      integratedDistributorsTranslocoLoadService.isTranslationLoaded$.subscribe((loaded) => emits.push(loaded));

      expect(emits[0]).toBeTruthy();
    });

    it('should return translation is loaded if manage contractors feature scope is loaded successfully', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'selectTranslation').mockReturnValue(
        of(<any>{
          title: 'Integrated Distributors',
        })
      );
      translocoService.events$ = of(<TranslocoEvents>{
        type: 'translationLoadSuccess',
        payload: { scope: featureScopeName },
      });

      const integratedDistributorsTranslocoLoadService = TestBed.inject(IntegratedDistributorsTranslocoLoadService);
      const emits: any[] = [];
      integratedDistributorsTranslocoLoadService.isTranslationLoaded$.subscribe((loaded) => emits.push(loaded));

      expect(emits[0]).toBeTruthy();
    });
  });
});
