import { TestBed } from '@angular/core/testing';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content-search/feature';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { LibraryTakeoffSearchConfigFactory } from '../services/factories/library-takeoff-search-config.factory';
import { TakeoffLibraryStateService } from './takeoff-library-state.service';

describe('TakeoffLibraryStateService', () => {
  beforeEach(() => {
    const configFactory = MockService(LibraryTakeoffSearchConfigFactory, { getSearchConfigs: () => of()});

    TestBed.configureTestingModule({
      providers: [
        TakeoffLibraryStateService,
        { provide: LibraryTakeoffSearchConfigFactory, useFactory: () => configFactory },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(TakeoffLibraryStateService);
    expect(subject).toBeTruthy();
  });

  it('should provide searchProviderConfigs$', () => {
    const expectedConfigs = <any>[{ provider: 'A' }, { provider: 'B' }];
    const configFactory = TestBed.inject(LibraryTakeoffSearchConfigFactory);
    spyOn(configFactory, 'getSearchConfigs').and.returnValue(of(expectedConfigs));

    let actualConfigs: ContentSearchProviderConfig[]
    const subject = TestBed.inject(TakeoffLibraryStateService) as TakeoffLibraryStateService;
    subject.searchProviderConfigs$.subscribe((result) => actualConfigs = result);
    expect(actualConfigs).toEqual(expectedConfigs);
  });
});
