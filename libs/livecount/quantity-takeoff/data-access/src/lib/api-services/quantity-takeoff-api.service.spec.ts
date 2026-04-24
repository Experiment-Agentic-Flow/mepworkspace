import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { QuantityTakeoffApiService } from './quantity-takeoff-api.service';
import { QuantityTakeoffManagerFacade } from '../+state/quantity-takeoff-manager/quantity-takeoff-manager.facade';

describe('QuantityTakeoffApiService', () => {
  let facadeMock: Partial<QuantityTakeoffManagerFacade>;

  beforeEach(() => {
    facadeMock = {
      objects3DIdentifiers$: of([]),
    };

    TestBed.configureTestingModule({
      providers: [
        QuantityTakeoffApiService,
        { provide: QuantityTakeoffManagerFacade, useValue: facadeMock },
      ],
    });
  });

  describe('objects3DIdentifiers$', () => {
    it('should provide the currently selected 3D object identifiers', () => {
      const identifiers = [{ referenceId: 'reference-id', modelIndices: [1, 2, 3] }];
      facadeMock.objects3DIdentifiers$ = of(identifiers);

      const subject = TestBed.inject(QuantityTakeoffApiService);
      let objects3DIdentifiers: typeof identifiers | undefined;
      subject.objects3DIdentifiers$.subscribe((objects3D) => (objects3DIdentifiers = objects3D));

      expect(objects3DIdentifiers).toEqual(identifiers);
    });
  });
});
