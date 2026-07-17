import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { firstValueFrom, Subject } from 'rxjs';
import * as CustomPropertiesActions from './custom-properties.actions';
import * as CustomPropertiesSelectors from './custom-properties.selectors';
import { CustomPropertiesFacade } from './custom-properties.facade';
import { PsetDefinition } from '@hcworkspace/livecount/quantity-takeoff/model';

describe('CustomPropertiesFacade', () => {
  let actions$: Subject<any>;

  beforeEach(() => {
    jest.resetAllMocks();
    actions$ = new Subject();
    TestBed.configureTestingModule({
      providers: [
        CustomPropertiesFacade,
        provideMockStore({ initialState: { customProperties: { customProperties: [] } } }),
        provideMockActions(() => actions$),
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('loadCustomProperties', () => {
    it('should dispatch loadCustomProperties action', () => {
      // Arrange
      const storeMock = TestBed.inject(MockStore);
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(CustomPropertiesFacade);

      // Act
      subject.loadCustomProperties();

      // Assert
      expect(dispatchSpy).toHaveBeenCalledWith(CustomPropertiesActions.loadCustomProperties());
    });
  });

  describe('customProperties signal', () => {
    it('should expose customProperties as a signal from the store', () => {
      // Arrange
      const expectedCustomProperties: PsetDefinition[] = [
        {
          id: 'cp-002',
          propertyName: 'Pipe Diameter',
          pSetName: 'Dimensions',
          propertyType: 1 as any,
          activatedDate: new Date(),
        },
      ];
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(CustomPropertiesSelectors.getCustomProperties, expectedCustomProperties);
      storeMock.refreshState();

      // Act
      const subject = TestBed.inject(CustomPropertiesFacade);

      // Assert
      expect(subject.customProperties()).toEqual(expectedCustomProperties);
    });
  });

  describe('loadCustomPropertiesSuccess$', () => {
    it('should emit when loadCustomPropertiesSuccess action is dispatched', async () => {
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
      const subject = TestBed.inject(CustomPropertiesFacade);

      // Act
      const resultPromise = firstValueFrom(subject.loadCustomPropertiesSuccess$);
      actions$.next(CustomPropertiesActions.loadCustomPropertiesSuccess({ customProperties, isStorageCreated: true }));
      const result = await resultPromise;

      // Assert
      expect(result).toEqual(
        CustomPropertiesActions.loadCustomPropertiesSuccess({ customProperties, isStorageCreated: true })
      );
    });
  });

  describe('loadCustomPropertiesFailure$', () => {
    it('should emit when loadCustomPropertiesFailure action is dispatched', async () => {
      // Arrange
      const error = 'HTTP 500 error';
      const subject = TestBed.inject(CustomPropertiesFacade);

      // Act
      const resultPromise = firstValueFrom(subject.loadCustomPropertiesFailure$);
      actions$.next(CustomPropertiesActions.loadCustomPropertiesFailure({ error }));
      const result = await resultPromise;

      // Assert
      expect(result).toEqual(CustomPropertiesActions.loadCustomPropertiesFailure({ error }));
    });
  });

  describe('isStorageCreated signal', () => {
    it('should return false from initial state', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(CustomPropertiesSelectors.getIsStorageCreated, false);
      storeMock.refreshState();

      const subject = TestBed.inject(CustomPropertiesFacade);

      expect(subject.isStorageCreated()).toBe(false);
    });

    it('should return true when storage has been created', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(CustomPropertiesSelectors.getIsStorageCreated, true);
      storeMock.refreshState();

      const subject = TestBed.inject(CustomPropertiesFacade);

      expect(subject.isStorageCreated()).toBe(true);
    });
  });

  describe('saveCustomProperties', () => {
    it('should dispatch saveCustomProperties action with correct properties and storage flag', () => {
      // Arrange
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(CustomPropertiesSelectors.getIsStorageCreated, true);
      storeMock.refreshState();
      const dispatchSpy = jest.spyOn(storeMock, 'dispatch');
      const subject = TestBed.inject(CustomPropertiesFacade);

      const customProperties: PsetDefinition[] = [
        { id: 'cp-001', propertyName: 'Wall Thickness', pSetName: '', propertyType: 1 as any },
      ];

      // Act
      subject.saveCustomProperties(customProperties);

      // Assert
      expect(dispatchSpy).toHaveBeenCalledWith(
        CustomPropertiesActions.saveCustomProperties({ customProperties, isStorageCreated: true })
      );
    });
  });

  describe('saveCustomPropertiesSuccess$', () => {
    it('should emit when saveCustomPropertiesSuccess action is dispatched', async () => {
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
      const subject = TestBed.inject(CustomPropertiesFacade);

      // Act
      const resultPromise = firstValueFrom(subject.saveCustomPropertiesSuccess$);
      actions$.next(CustomPropertiesActions.saveCustomPropertiesSuccess({ customProperties }));
      const result = await resultPromise;

      // Assert
      expect(result).toEqual(CustomPropertiesActions.saveCustomPropertiesSuccess({ customProperties }));
    });
  });

  describe('saveCustomPropertiesFailure$', () => {
    it('should emit when saveCustomPropertiesFailure action is dispatched', async () => {
      // Arrange
      const error = new Error('Save failed');
      const subject = TestBed.inject(CustomPropertiesFacade);

      // Act
      const resultPromise = firstValueFrom(subject.saveCustomPropertiesFailure$);
      actions$.next(CustomPropertiesActions.saveCustomPropertiesFailure({ error }));
      const result = await resultPromise;

      // Assert
      expect(result).toEqual(CustomPropertiesActions.saveCustomPropertiesFailure({ error }));
    });
  });
});
