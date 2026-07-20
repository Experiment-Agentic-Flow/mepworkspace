import { Observable, of, ReplaySubject, throwError } from 'rxjs';
import { PricingConfiguration } from '../../models/erp-registration-service/responses/pricing-configuration.model';
import { DistributorErpRegistration } from '../../models/erp-registration-service/responses/distributor-erp-registration.model';
import { ErpRegistrationService } from '../../services/erp-registration.service';
import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ErpRegistrationEffects } from './erp-registration.effects';
import * as ErpRegistrationActions from './erp-registration.actions';
import { HttpErrorResponse } from '@angular/common/http';

describe('ErpRegistrationEffects', () => {
  let actions$: Observable<any> | ReplaySubject<any>;
  let mockDistributorErpRegistration = {
    id: '1',
    companyCode: 'COMP123',
    distributorId: 'DIST123',
    pricingConfiguration: {
      priceListId: 'PL1',
      currencyCode: 'USD',
      distributorUrl: 'http://distributor.url',
      erpSystem: 'ERP1',
      pricingEnabled: true,
      pricingErpCode: 'PRC123',
      pricingSource: 'Source1',
    } as PricingConfiguration,
  } as DistributorErpRegistration;

  const mockErpRegistrationService = {
    getDistributorErpRegistration: jest.fn(),
  } as Partial<ErpRegistrationService>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ErpRegistrationEffects,
        { provide: ErpRegistrationService, useFactory: () => mockErpRegistrationService },
        provideMockActions(() => actions$),
      ],
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    const effects = TestBed.inject(ErpRegistrationEffects);
    expect(effects).toBeTruthy();
  });

  describe('loadDistributorErpRegistration$', () => {
    it('should dispatch the LoadDistributorErpRegistrationSuccess action when load operation succeeds', () => {
      actions$ = of(new ErpRegistrationActions.LoadDistributorErpRegistration(undefined));

      const emits = [];
      const erpRegistrationService = TestBed.inject(ErpRegistrationService);
      const loadDistributorErpRegistrationSpy = jest
        .spyOn(erpRegistrationService, 'getDistributorErpRegistration')
        .mockReturnValue(of(mockDistributorErpRegistration));

      const effect = TestBed.inject(ErpRegistrationEffects);
      effect.loadDistributorErpRegistration$.subscribe((result) => {
        emits.push(result);
      });

      expect(loadDistributorErpRegistrationSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(
        new ErpRegistrationActions.LoadDistributorErpRegistrationSuccess(mockDistributorErpRegistration)
      );
    });

    it('should dispatch the LoadDistributorErpRegistrationFailure action when load succeeds but the response is invalid', () => {
      actions$ = of(new ErpRegistrationActions.LoadDistributorErpRegistration(undefined));

      const emits = [];
      const erpRegistrationService = TestBed.inject(ErpRegistrationService);
      const loadDistributorErpRegistrationSpy = jest
        .spyOn(erpRegistrationService, 'getDistributorErpRegistration')
        .mockReturnValue(of(undefined));

      const effect = TestBed.inject(ErpRegistrationEffects);
      effect.loadDistributorErpRegistration$.subscribe((result) => {
        emits.push(result);
      });

      expect(loadDistributorErpRegistrationSpy).toHaveBeenCalled();
      expect(emits[0]).toStrictEqual(
        new ErpRegistrationActions.LoadDistributorErpRegistrationFailure('No distributor ERP registration found.')
      );
    });

    it('should dispatch the LoadDistributorErpRegistrationFailure action when load fails', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      actions$ = of(new ErpRegistrationActions.LoadDistributorErpRegistration(undefined));

      const emits = [];
      const erpRegistrationService = TestBed.inject(ErpRegistrationService);
      const loadDistributorErpRegistrationSpy = jest
        .spyOn(erpRegistrationService, 'getDistributorErpRegistration')
        .mockReturnValue(throwError('Fake Error'));

      const effect = TestBed.inject(ErpRegistrationEffects);
      effect.loadDistributorErpRegistration$.subscribe((result) => {
        emits.push(result);
      });

      expect(loadDistributorErpRegistrationSpy).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('Load Distributor ERP Registration Error:', 'Fake Error');
      expect(emits[0]).toStrictEqual(new ErpRegistrationActions.LoadDistributorErpRegistrationFailure('Fake Error'));

      consoleSpy.mockRestore();
    });

    it('should dispatch the LoadDistributorErpRegistrationNotFound action when the distributor ERP registration is not found', () => {
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation();
      actions$ = of(new ErpRegistrationActions.LoadDistributorErpRegistration(undefined));

      const errorResponse = new HttpErrorResponse({
        status: 404,
        statusText: 'Not Found',
      });

      const emits = [];
      const erpRegistrationService = TestBed.inject(ErpRegistrationService);
      const loadDistributorErpRegistrationSpy = jest
        .spyOn(erpRegistrationService, 'getDistributorErpRegistration')
        .mockReturnValue(throwError(() => errorResponse));

      const effect = TestBed.inject(ErpRegistrationEffects);
      effect.loadDistributorErpRegistration$.subscribe((result) => {
        emits.push(result);
      });

      expect(loadDistributorErpRegistrationSpy).toHaveBeenCalled();
      expect(consoleSpy).toHaveBeenCalledWith('Distributor ERP Registration was not found:', errorResponse);
      expect(emits[0]).toStrictEqual(new ErpRegistrationActions.LoadDistributorErpRegistrationNotFound(errorResponse));

      consoleSpy.mockRestore();
    });
  });
});
