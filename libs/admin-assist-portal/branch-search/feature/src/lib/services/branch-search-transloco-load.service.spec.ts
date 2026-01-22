import { TestBed } from '@angular/core/testing';
import { TranslocoEvents, TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import { BranchSearchTranslocoLoadService } from './branch-search-transloco-load.service';
import { featureScopeName } from '../transloco.scope';

describe('BranchSearchTranslocoLoadService', () => {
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
      providers: [BranchSearchTranslocoLoadService],
    });
  });

  it('should be created', () => {
    const branchSearchTranslocoLoadService = TestBed.inject(BranchSearchTranslocoLoadService);
    expect(branchSearchTranslocoLoadService).toBeTruthy();
  });

  describe('Translation Loaded', () => {
    it('should return translation is loaded if available translation container manage contractors feature scope name', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'selectTranslation').mockReturnValue(
        of(<any>{
          'branchSearch.title': 'Branch',
        })
      );

      const branchSearchTranslocoLoadService = TestBed.inject(BranchSearchTranslocoLoadService);
      const emits: any[] = [];
      branchSearchTranslocoLoadService.isTranslationLoaded$.subscribe((loaded) => emits.push(loaded));

      expect(emits[0]).toBeTruthy();
    });

    it('should return translation is loaded if manage contractors feature scope is loaded successfully', () => {
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'selectTranslation').mockReturnValue(
        of(<any>{
          title: 'Branch Search',
        })
      );
      translocoService.events$ = of(<TranslocoEvents>{
        type: 'translationLoadSuccess',
        payload: { scope: featureScopeName },
      });

      const branchSearchTranslocoLoadService = TestBed.inject(BranchSearchTranslocoLoadService);
      const emits: any[] = [];
      branchSearchTranslocoLoadService.isTranslationLoaded$.subscribe((loaded) => emits.push(loaded));

      expect(emits[0]).toBeTruthy();
    });
  });
});
