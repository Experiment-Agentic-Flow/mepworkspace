import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { ReplaySubject, of, throwError } from 'rxjs';
import { CustomPropertiesService } from '../../services/custom-properties.service';
import * as CustomPropertiesActions from './custom-properties.actions';
import { CustomPropertiesEffects } from './custom-properties.effects';
import { PsetDefinition } from '@hcworkspace/livecount/quantity-takeoff/model';

describe('CustomPropertiesEffects', () => {
  let actions$: ReplaySubject<Action>;
  let customPropertiesService: jest.Mocked<CustomPropertiesService>;

  beforeEach(() => {
    jest.resetAllMocks();
    actions$ = new ReplaySubject(1);
    customPropertiesService = MockService(CustomPropertiesService) as jest.Mocked<CustomPropertiesService>;

    TestBed.configureTestingModule({
      providers: [
        CustomPropertiesEffects,
        provideMockStore({ initialState: {} }),
        provideMockActions(() => actions$),
        { provide: CustomPropertiesService, useFactory: () => customPropertiesService },
      ],
    });
  });

  describe('loadCustomProperties$', () => {
    it('should dispatch loadCustomPropertiesSuccess on successful service call', (done) => {
      // Arrange
      const customProperties: PsetDefinition[] = [
        {
          id: 'cp-001',
          propertyName: 'Wall Thickness',
          pSetName: 'Custom',
          propertyType: 1 as any,
          activatedDate: new Date(),
        },
      ];
      customPropertiesService.loadCustomProperties = jest
        .fn()
        .mockReturnValue(of({ customProperties, isStorageCreated: true }));

      const effects = TestBed.inject(CustomPropertiesEffects);

      // Act
      actions$.next(CustomPropertiesActions.loadCustomProperties());

      // Assert
      effects.loadCustomProperties$.subscribe((result) => {
        expect(result).toEqual(
          CustomPropertiesActions.loadCustomPropertiesSuccess({ customProperties, isStorageCreated: true })
        );
        done();
      });
    });

    it('should dispatch loadCustomPropertiesFailure when service throws', (done) => {
      // Arrange
      const error = new Error('Service unavailable');
      customPropertiesService.loadCustomProperties = jest.fn().mockReturnValue(throwError(() => error));

      const effects = TestBed.inject(CustomPropertiesEffects);

      // Act
      actions$.next(CustomPropertiesActions.loadCustomProperties());

      // Assert
      effects.loadCustomProperties$.subscribe((result) => {
        expect(result).toEqual(CustomPropertiesActions.loadCustomPropertiesFailure({ error }));
        done();
      });
    });

    it('should call customPropertiesService.loadCustomProperties when loadCustomProperties action is dispatched', (done) => {
      // Arrange
      customPropertiesService.loadCustomProperties = jest
        .fn()
        .mockReturnValue(of({ customProperties: [], isStorageCreated: true }));
      const effects = TestBed.inject(CustomPropertiesEffects);

      // Act
      actions$.next(CustomPropertiesActions.loadCustomProperties());

      // Assert
      effects.loadCustomProperties$.subscribe(() => {
        expect(customPropertiesService.loadCustomProperties).toHaveBeenCalledTimes(1);
        done();
      });
    });
  });

  describe('saveCustomProperties$', () => {
    it('should dispatch saveCustomPropertiesSuccess on successful service call', (done) => {
      // Arrange
      const customProperties: PsetDefinition[] = [
        {
          id: 'cp-001',
          propertyName: 'Wall Thickness',
          pSetName: 'Custom',
          propertyType: 1 as any,
          activatedDate: new Date(),
        },
      ];
      customPropertiesService.saveCustomProperties = jest.fn().mockReturnValue(of(customProperties));
      const effects = TestBed.inject(CustomPropertiesEffects);

      // Act
      actions$.next(CustomPropertiesActions.saveCustomProperties({ customProperties, isStorageCreated: false }));

      // Assert
      effects.saveCustomProperties$.subscribe((result) => {
        expect(result).toEqual(CustomPropertiesActions.saveCustomPropertiesSuccess({ customProperties }));
        done();
      });
    });

    it('should dispatch saveCustomPropertiesFailure when service throws', (done) => {
      // Arrange
      const error = new Error('Network error');
      customPropertiesService.saveCustomProperties = jest.fn().mockReturnValue(throwError(() => error));
      const effects = TestBed.inject(CustomPropertiesEffects);

      // Act
      actions$.next(CustomPropertiesActions.saveCustomProperties({ customProperties: [], isStorageCreated: true }));

      // Assert
      effects.saveCustomProperties$.subscribe((result) => {
        expect(result).toEqual(CustomPropertiesActions.saveCustomPropertiesFailure({ error }));
        done();
      });
    });

    it('should call customPropertiesService.saveCustomProperties with correct args', (done) => {
      // Arrange
      const customProperties: PsetDefinition[] = [
        { id: 'cp-001', propertyName: 'Wall Thickness', pSetName: '', propertyType: 1 as any },
      ];
      customPropertiesService.saveCustomProperties = jest.fn().mockReturnValue(of(customProperties));
      const effects = TestBed.inject(CustomPropertiesEffects);

      // Act
      actions$.next(CustomPropertiesActions.saveCustomProperties({ customProperties, isStorageCreated: true }));

      // Assert
      effects.saveCustomProperties$.subscribe(() => {
        expect(customPropertiesService.saveCustomProperties).toHaveBeenCalledWith(customProperties, true);
        done();
      });
    });
  });
});
