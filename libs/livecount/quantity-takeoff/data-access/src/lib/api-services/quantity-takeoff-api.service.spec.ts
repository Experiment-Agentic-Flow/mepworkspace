import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { QuantityTakeoffApiService } from './quantity-takeoff-api.service';
import * as quantityTakeoffManagerQuery from '../+state/quantity-takeoff-manager/quantity-takeoff-manager.selectors';
import { MepGridViewsFacade } from '@hcworkspace/livecount/mep-grid-views/data-access';
import { of } from 'rxjs';
import { View } from '@hcworkspace/livecount/mep-grid-views/model';

describe('QuantityTakeoffApiService', () => {
  let service: QuantityTakeoffApiService;
  let store: MockStore;
  let mepGridViewsFacade: jest.Mocked<MepGridViewsFacade>;

  const mockView: View = {
    id: 'test-view-id',
    name: 'Test View',
    gridConfig: [],
    isDefaultView: false,
  };
  
  beforeEach(() => {
    const mepGridViewsFacadeMock = {
      isGridViewUpdated$: of(false),
      selectedView$: of(mockView),
      setIsGridUpdated: jest.fn(),
      loadSelectedViewGridConfig: jest.fn(),
    };
    TestBed.configureTestingModule({
      providers: [QuantityTakeoffApiService, provideMockStore({}),
        {
          provide: MepGridViewsFacade,
          useValue: mepGridViewsFacadeMock,
        },
      ],
    });

    service = TestBed.inject(QuantityTakeoffApiService);
    store = TestBed.inject(MockStore);
    mepGridViewsFacade = TestBed.inject(MepGridViewsFacade) as jest.Mocked<MepGridViewsFacade>;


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

  describe('isGridViewUpdated$', () => {
    it('should expose isGridViewUpdated$ from MepGridViewsFacade', (done) => {
      service.isGridViewUpdated$.subscribe((isUpdated) => {
        expect(isUpdated).toBe(false);
        done();
      });
    });

    it('should reflect changes in grid view update state', (done) => {
      mepGridViewsFacade.isGridViewUpdated$ = of(true);
      const newService = new QuantityTakeoffApiService(store, mepGridViewsFacade);

      newService.isGridViewUpdated$.subscribe((isUpdated) => {
        expect(isUpdated).toBe(true);
        done();
      });
    });
  });

  describe('selectedView$', () => {
    it('should expose selectedView$ from MepGridViewsFacade', (done) => {
      service.selectedView$.subscribe((view) => {
        expect(view).toEqual(mockView);
        done();
      });
    });

    it('should reflect changes in selected view', (done) => {
      const updatedView: View = {
        ...mockView,
        name: 'Updated View',
      };
      mepGridViewsFacade.selectedView$ = of(updatedView);
      const newService = new QuantityTakeoffApiService(store, mepGridViewsFacade);

      newService.selectedView$.subscribe((view) => {
        expect(view).toEqual(updatedView);
        expect(view.name).toBe('Updated View');
        done();
      });
    });
  });

   describe('setIsGridUpdated', () => {
    it('should call setIsGridUpdated on MepGridViewsFacade with true', () => {
      service.setIsGridUpdated(true);
      
      expect(mepGridViewsFacade.setIsGridUpdated).toHaveBeenCalledWith(true);
      expect(mepGridViewsFacade.setIsGridUpdated).toHaveBeenCalledTimes(1);
    });

    it('should call setIsGridUpdated on MepGridViewsFacade with false', () => {
      service.setIsGridUpdated(false);
      
      expect(mepGridViewsFacade.setIsGridUpdated).toHaveBeenCalledWith(false);
      expect(mepGridViewsFacade.setIsGridUpdated).toHaveBeenCalledTimes(1);
    });
  });

  describe('loadSelectedViewGridConfig', () => {
    it('should call loadSelectedViewGridConfig on MepGridViewsFacade and return result', async () => {
      const mockGridConfig = [
        { id: 'col1', name: 'Column 1', type: 'string' },
        { id: 'col2', name: 'Column 2', type: 'number' },
      ];
      mepGridViewsFacade.loadSelectedViewGridConfig.mockResolvedValue(mockGridConfig);

      const result = await service.loadSelectedViewGridConfig();

      expect(mepGridViewsFacade.loadSelectedViewGridConfig).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockGridConfig);
    });
  });
});
