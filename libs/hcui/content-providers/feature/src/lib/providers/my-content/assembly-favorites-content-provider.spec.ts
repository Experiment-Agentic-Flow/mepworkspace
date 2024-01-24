import { TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import {
  AssemblyFavoritesSearchAdapter,
  FavoritesSearchService,
} from '@hcworkspace/hcui/content-provider/item-library/data-access';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AssemblyFavoritesContentProvider } from './assembly-favorites-content-provider';
import { featureScopeName } from '../../transloco.scope';

describe('AssemblyFavoritesContentProvider', () => {
  beforeEach(() => {
    const assemblyFavoritesSearchAdapterStub = {};
    const favoritesSearchServiceStub = {};

    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess', payload: { scope: featureScopeName } }),
      translate(item) {
        return item;
      },
    };

    const stateServiceStub = {
      selectedEstimate$: of(<any>{ industry: DiscriminatorIndustry.Mechanical }),
      featureFlagData$: of({
        TruEst_UKLicense: false,
      }),
    };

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
      providers: [
        AssemblyFavoritesContentProvider,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: AssemblyFavoritesSearchAdapter, useFactory: () => assemblyFavoritesSearchAdapterStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: FavoritesSearchService, useFactory: () => favoritesSearchServiceStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyFavoritesContentProvider);
    expect(subject).toBeDefined();
  });
});
