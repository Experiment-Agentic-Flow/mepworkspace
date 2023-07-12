import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ContentProviderFactory } from './../services/factories/content-provider.factory';
import { TakeoffFavoritesFeatureStateService } from './takeoff-favorites-state.service';
import { FavoritesContentProvider } from '@hcworkspace/hcui/content-providers/feature';
import { MockService } from 'ng-mocks';

describe('TakeoffFavoritesStateService', () => {
  beforeEach(() => {
    const favoritesProvider = MockService(FavoritesContentProvider)

    TestBed.configureTestingModule({
      providers: [
        TakeoffFavoritesFeatureStateService,
        { provide: FavoritesContentProvider, useFactory: () => favoritesProvider },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffFavoritesFeatureStateService);
    expect(subject).toBeTruthy();
  });

  it('should provide favorite search configuration', () => {
    const providerFactory = TestBed.inject(FavoritesContentProvider);
    providerFactory.providerKey = 'test-favorites-key'

    let configs = [];
    const subject = TestBed.inject(TakeoffFavoritesFeatureStateService);
    subject.searchProviderConfigs$.subscribe((searchConfigs) => configs = searchConfigs);
    expect(configs[0].providerKey).toEqual('test-favorites-key');
  });
});
