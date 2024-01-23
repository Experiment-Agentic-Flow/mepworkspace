import { TestBed } from '@angular/core/testing';
import { TranslocoEvents, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';

import { ManageContractorsTranslocoLoadService } from './manage-contractors-transloco-load.service';
import { featureScopeName } from './transloco.scope';

describe('ManageContractorsTranslocoLoadService', () => {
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
      providers: [ManageContractorsTranslocoLoadService],
    });
  });

  it('should be created', () => {
    const manageContractorsTranslocoLoadService = TestBed.inject(ManageContractorsTranslocoLoadService);
    expect(manageContractorsTranslocoLoadService).toBeTruthy();
  });

  describe('Translation Loaded', () => {
    it('should return translation is loaded if available translation container manage contractors feature scope name', () => {
      const translocoService = TestBed.inject(TranslocoService);
      spyOn(translocoService, 'selectTranslation').and.returnValue(
        of(<any>{
          'manageContractors.branch': 'Branch',
        })
      );

      const manageContractorsTranslocoLoadService = TestBed.inject(ManageContractorsTranslocoLoadService);
      const emits: any[] = [];
      manageContractorsTranslocoLoadService.isTranslationLoaded$.subscribe((loaded) => emits.push(loaded));

      expect(emits[0]).toBeTruthy();
    });

    it('should return translation is loaded if manage contractors feature scope is loaded successfully', () => {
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

      const manageContractorsTranslocoLoadService = TestBed.inject(ManageContractorsTranslocoLoadService);
      const emits: any[] = [];
      manageContractorsTranslocoLoadService.isTranslationLoaded$.subscribe((loaded) => emits.push(loaded));

      expect(emits[0]).toBeTruthy();
    });
  });
});
