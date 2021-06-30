import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { EMPTY, of } from 'rxjs';
import { SitesStateService } from './sites-state.service';

describe('SitesStateService', () => {
  const licenseFacadeStub = <any>{
    get featureNewApplicationNavigation$() {
      return EMPTY;
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SitesStateService,
        {
          provide: LicenseFacade,
          useFactory: () => licenseFacadeStub,
        },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SitesStateService);
    expect(subject).toBeTruthy();
  });

  it('should return featureNewApplicationNavigation$ from LicenseFacade', () => {
    const licenseFacade: LicenseFacade = TestBed.inject(LicenseFacade);
    const results = [];
    spyOnProperty(licenseFacade, 'featureNewApplicationNavigation$').and.returnValue(of(true));
    const subject = TestBed.inject(SitesStateService);

    subject.featureNewApplicationNavigation$.subscribe((res) => results.push(res));

    expect(results[0]).toEqual(true);
  });
});