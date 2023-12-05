import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { MenuDefinition } from '../menu/menu-definition';
import { AllEstimatesMenuService } from './all-estimates-menu.service';
import { Menu } from '@hcworkspace/shared/application/navigation/model';

describe('AllEstimatesMenuService', () => {
  const menuDefinitionStub = {
    allEstimates() {
      return { id: 'menuAllEstimates' } as Menu;
    },
  };

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        AllEstimatesMenuService,
        { provide: MenuDefinition, useFactory: () => MockService(MenuDefinition, menuDefinitionStub) },
        {
          provide: LicenseFacade,
          useFactory: () =>
            MockService(LicenseFacade, {
              featureDevEstimatesLandingPage$: of(false),
            }),
        },
      ],
    })
  );

  it('should be created', () => {
    const subject = TestBed.inject(AllEstimatesMenuService);
    expect(subject).toBeTruthy();
  });

  it('should return the menu definition when the DevEstimatesLandingPage FF is enabled', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDevEstimatesLandingPage$ = of(true);

    const subject = TestBed.inject(AllEstimatesMenuService);

    const emissions = [];
    subject.allEstimatesManagement$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0][0].id).toBe('menuAllEstimates');
  });

  it('should return an empty array when the DevEstimatesLandingPage FF is not enabled', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureDevEstimatesLandingPage$ = of(false);

    const subject = TestBed.inject(AllEstimatesMenuService);

    const emissions = [];
    subject.allEstimatesManagement$.subscribe((v) => {
      emissions.push(v);
    });

    expect(emissions[0]).toEqual([]);
  });
});
