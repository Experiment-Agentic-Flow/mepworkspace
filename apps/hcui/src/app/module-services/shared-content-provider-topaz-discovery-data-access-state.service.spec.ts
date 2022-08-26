import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { SharedContentProviderTopazDiscoveryDataAccessStateService } from './shared-content-provider-topaz-discovery-data-access-state.service';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';

describe('SharedContentProviderTopazDiscoveryDataAccessStateService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedContentProviderTopazDiscoveryDataAccessStateService,
        {
          provide: LicenseFacade,
          useFactory: () =>
            MockService(LicenseFacade, {
              featureDevPriceLabourUnit$: of(true),
            }),
        },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedContentProviderTopazDiscoveryDataAccessStateService);
    expect(subject).toBeTruthy();
  });

  it('should build the starting breadcrumb', () => {
    const subject = TestBed.inject(SharedContentProviderTopazDiscoveryDataAccessStateService);

    const emits: any[] = [];
    subject.isSplitPriceLaborEnabled$.subscribe((enabled) => emits.push(enabled));

    expect(emits[0]).toBeTruthy();
  });
});
