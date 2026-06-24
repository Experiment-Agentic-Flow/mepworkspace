import { Observable, of, ReplaySubject, throwError } from 'rxjs';
import { DistributorOnboardingService } from '../../services/distributor-onboarding.service';
import { TestBed } from '@angular/core/testing';
import { DistributorOnboardingEffects } from './distributor-onboarding.effects';
import { provideMockActions } from '@ngrx/effects/testing';
import * as DistributorOnboardingActions from './distributor-onboarding.actions';
import { IntegrationCreated } from '../../models/distributor-onboarding-service/responses/integration-created.model';

describe('DistributorOnboardingEffects', () => {
  let actions$: Observable<any> | ReplaySubject<any>;

  const mockIntegrationCreated = {
    integrationId: '12345'
  } as IntegrationCreated;

  const mockDistributorOnboardingService = {
    createIntegration: jest.fn()
  } as Partial<DistributorOnboardingService>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        DistributorOnboardingEffects,
        { provide: DistributorOnboardingService, useFactory: () => mockDistributorOnboardingService },
        provideMockActions(() => actions$),
      ],
    });
  });

  afterEach(() => {
    jest.clearAllMocks(); 
  });

  it('should be created', () => {
    const effects = TestBed.inject(DistributorOnboardingEffects);
    expect(effects).toBeTruthy();
  });

  describe('createIntegration$', () => {
    it('should dispatch the CreateIntegrationSuccess action when createIntegration succeeds', () => {
      actions$ = of(new DistributorOnboardingActions.CreateIntegration(undefined));

      const emits = [];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const createIntegrationSpy = jest
        .spyOn(distributorOnboardingService, 'createIntegration')
        .mockReturnValue(of(mockIntegrationCreated));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.createIntegration$.subscribe((result) => {
        emits.push(result);
      });

      expect(createIntegrationSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(new DistributorOnboardingActions.CreateIntegrationSuccess(mockIntegrationCreated));
    });
  
    it('should dispatch the CreateIntegrationFailure action when createIntegration fails', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      actions$ = of(new DistributorOnboardingActions.CreateIntegration(undefined));

      const emits = [];
      const distributorOnboardingService = TestBed.inject(DistributorOnboardingService);
      const createIntegrationSpy = jest
        .spyOn(distributorOnboardingService, 'createIntegration')
        .mockReturnValue(throwError('Fake Error'));

      const effect = TestBed.inject(DistributorOnboardingEffects);
      effect.createIntegration$.subscribe((result) => {
        emits.push(result);
      });

      expect(createIntegrationSpy).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('Failed to create new Integration:', 'Fake Error');
      expect(emits[0]).toStrictEqual(new DistributorOnboardingActions.CreateIntegrationFailure('Fake Error'));

      consoleSpy.mockRestore();
    });
  });
});