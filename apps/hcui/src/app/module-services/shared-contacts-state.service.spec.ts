import { EMPTY } from 'rxjs';
import { SharedContactsStateService } from './shared-contacts-state.service';
import { TestBed } from '@angular/core/testing';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { of } from 'rxjs';

describe('SharedContactsStateService', () => {
  beforeEach(() => {
    const licenseFacadeStub: LicenseFacade = <any>{
      featureNewApplicationNavigation$: EMPTY
    };

    TestBed.configureTestingModule({
      providers: [
        SharedContactsStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub }
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(SharedContactsStateService);
    expect(subject).toBeTruthy();
  });

  it('should set "featureNewApplicationNavigation$" to value of "featureNewApplicationNavigation$" flag from the license facade', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureNewApplicationNavigation$ = of(true);

    const emits = [];
    const subject = TestBed.inject(SharedContactsStateService);
    subject.featureNewApplicationNavigation$.subscribe(e => emits.push(e));

    expect(emits[0]).toEqual(true);
  });
});
