import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { QuantityTakeoffApiService } from './quantity-takeoff-api.service';
import * as quantityTakeoffManagerQuery from '../+state/quantity-takeoff-manager/quantity-takeoff-manager.selectors';

describe('QuantityTakeoffApiService', () => {
  beforeEach(() => {
    const mepGridViewsFacadeMock = {
      setIsGridUpdated: jest.fn(),
      loadSelectedViewGridConfig: jest.fn(),
    };
    TestBed.configureTestingModule({
      providers: [QuantityTakeoffApiService, provideMockStore({}),
        {
          useValue: mepGridViewsFacadeMock,
        },
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  describe('objects3DToHighlight$', () => {
    it('should provide the currently selected objects 3D to highlight', () => {
      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(quantityTakeoffManagerQuery.getObjects3DToHighlight, {
        referenceId: 'reference-id',
        modelIndices: [1, 2, 3],
      });

      const subject = TestBed.inject(QuantityTakeoffApiService);
      let objects3DToHighlight;
      subject.objects3DToHighlight$.subscribe((objects3D) => (objects3DToHighlight = objects3D));

      expect(objects3DToHighlight).toEqual({ referenceId: 'reference-id', modelIndices: [1, 2, 3] });
    });
  });
});
