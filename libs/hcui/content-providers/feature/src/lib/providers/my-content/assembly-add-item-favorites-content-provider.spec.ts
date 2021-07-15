import { TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import {
  AssemblyAddItemFavoritesSearchAdaper,
  FavoritesSearchAdapter,
  FavoritesSearchService,
} from '@hcworkspace/hcui/content-providers/my-content/data-access';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AssemblyAddItemFavoritesContentProvider } from './assembly-add-item-favorites-content-provider';
import { scopeName } from '../../transloco.scope';

describe('AssemblyAddItemFavoritesContentProvider', () => {
  beforeEach(() => {
    const assemblyAddItemFavoritesSearchAdaperStub = {};
    const favoritesSearchServiceStub = {};

    const translocoServiceStub: TranslocoService = <any>{
      events$: of({ type: 'translationLoadSuccess', payload: { scope: scopeName } }),
      translate(item) {
        return item;
      },
    };

    const stateServiceStub = {
      selectedEstimate$: of(<any>{ industry: DiscriminatorIndustry.Mechanical }),
      featureFlagData$: of({
        TruEst_UKLicense: false,
        TruEst_SwissLicense: false,
      }),
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        AssemblyAddItemFavoritesContentProvider,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: AssemblyAddItemFavoritesSearchAdaper, useFactory: () => assemblyAddItemFavoritesSearchAdaperStub },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: FavoritesSearchService, useFactory: () => favoritesSearchServiceStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyAddItemFavoritesContentProvider);
    expect(subject).toBeDefined();
  });
});
