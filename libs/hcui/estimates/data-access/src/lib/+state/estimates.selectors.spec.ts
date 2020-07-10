import { estimatesQuery } from './estimates.selectors';
import { Currency } from '@hcworkspace/utils-common';
import { PhysicalDrawing, UniqueTakeoffs } from '@hcworkspace/data-models/estimate-models';
import { MeasurementSystem, Estimate, draft, LaborUnits } from '../models';

describe('Estimates Selectors', () => {
  const ERROR_MSG = 'No Error Available';
  const getEstimatesId = it => it['id'];

  let storeState;

  beforeEach(() => {
    const createEstimates = (id: string,
      name: string,
      isDeleted: boolean,
      measurementSystem: MeasurementSystem,
      projectId: string,
      estimateid: string,
      estimatorName: string,
      dueDate: Date,
      isPricingLoaded: boolean = undefined,
      physicalDrawings: PhysicalDrawing[] = []): Estimate => (
        {
          id,
          name: name || `name-${id}`, isDeleted: isDeleted, measurementSystem: measurementSystem,
          projectId: projectId, estimateid: estimateid, estimatorName: estimatorName,
          dueDate: dueDate, createdDate: null,
          laborUnits: LaborUnits.TrimbleLabor,
          priceUpdateAvailable: null,
          datePriceUpdateAvailable: null,
          physicalDrawings: physicalDrawings,
          currency: Currency.USD,
          mcaaLaborChosen: false,
          region: 'US',
          industry: 'Mechanical',
          status: draft,
          isFinalPricingLoaded: isPricingLoaded,
          contentLanguage: 'en'
        });

    const createTakeoff = (fittingEntryId: string, price: number, labor: number): UniqueTakeoffs =>
      <any>{
        fittingEntryId: fittingEntryId,
        unitPrice: price,
        unitLabor: labor
    };

    storeState = {
      estimates: {
        estimateList: [
          createEstimates('PRODUCT-AAA', 'name', false, MeasurementSystem.MetricScale, 'projectId', 'estimateid', 'estimatorname', new Date(), true),
          createEstimates('PRODUCT-BBB', 'name', false, MeasurementSystem.UsScale, 'projectId', 'estimateid', 'estimatorname', new Date(), false,
            <any>[
              { id: 'drawing1', name: 'name-drawing1' },
              { id: 'drawing2', name: 'name-drawing2' }
            ]),
          createEstimates('PRODUCT-CCC', 'name', false, MeasurementSystem.UsScale, 'projectId', 'estimateid', 'estimatorname', new Date()),
        ],
        selectedId: 'PRODUCT-BBB',
        error: ERROR_MSG,
        loaded: true,
        selectedEstimateLoaded: true,
        selectedPhysicalDrawingId: 'drawing2',
        estimatesNavigationList: {
          estimate1: 'estimate1-id',
          estimate2: 'estimate2-id'
        },
        uniqueLuckinsTakeoffItems: [
          createTakeoff('123', 1, 2),
          createTakeoff('456', 5, 0)
        ],
        successOnEstimateTransfer: true,
        errorOnEstimateTransfer: false
      }
    };
  });

  describe('Estimates Selectors', () => {
    it('getAllEstimates() should return the list of Estimates', () => {
      const results = estimatesQuery.getAllEstimates(storeState);
      const selId = getEstimatesId(results[1]);

      expect(results.length).toBe(3);
      expect(selId).toBe('PRODUCT-BBB');
    });

    describe('getEstimateSetupNavigationList()', () => {

      it('should return the list of estimate set up navigation urls, for each estimate', () => {
        const result = estimatesQuery.getEstimateSetupNavigationList(storeState);
        expect(result).toEqual({
          estimate1: 'estimate1-id',
          estimate2: 'estimate2-id'
        });
      });

      it('should return an empty list of the estimate is not loaded', () => {
        const updatedState = {
          estimates: {
            loaded: false,
          }
        };

        const result = estimatesQuery.getEstimateSetupNavigationList(updatedState);
        expect(result).toEqual({ });
      });

      it('should return an empty list if the navigation list is empty and an estimate is loaded', () => {
        const updatedState = {
          estimates: {
            loaded: true,
          }
        };

        const result = estimatesQuery.getEstimateSetupNavigationList(updatedState);
        expect(result).toEqual({ });
      });

      it('getLuckinsTakeoffItems() should return list of unique takeoff items for UK estimates across all drawings', () => {
        const results = estimatesQuery.getLuckinsTakeoffItems(storeState);

        expect(results.length).toEqual(2);
      });

      it('getLuckinsTakeoffItems() should return an empty list if the estimate is not loaded', () => {
        const updatedState = {
          estimates: {
            loaded: false
          }
        };

        const result = estimatesQuery.getLuckinsTakeoffItems(updatedState);
        expect(result).toEqual([]);
      });
    });


    describe('getEstimateSetupNavigationUrl()', () => {
      it('should return the url for the selected estimate', () => {
        const updatedState = {
          estimates: {
            loaded: true,
            selectedId: 'estimate2',
            estimatesNavigationList: {
              estimate1: 'estimate1-id',
              estimate2: '/urlforselectedestimate'
            }
          }
        };

        const result = estimatesQuery.getEstimateSetupNavigationUrl(updatedState);
        expect(result).toEqual('/urlforselectedestimate');
      });

      it('should return the default nav url when an estimate is selected and estimatesNavigationList does not exist', () => {
        const updatedState = {
          estimates: {
            loaded: true,
            selectedId: 'estimate1'
          }
        };

        const result = estimatesQuery.getEstimateSetupNavigationUrl(updatedState);
        expect(result).toEqual('/estimate-setup');
      });

      it('should return the default nav url when an estimate is not selected and estimatesNavigationList does not exist', () => {
        const updatedState = {
          estimates: {
            loaded: false
          }
        };

        const result = estimatesQuery.getEstimateSetupNavigationUrl(updatedState);
        expect(result).toEqual('/estimate-setup');
      });

      it('should return /estimate-setup if not url has been saved', () => {
        const updatedState = {
          estimates: {
            loaded: true,
            selectedId: 'estimate1-id',
            estimatesNavigationList: {
              estimate1: 'estimate1-id',
              estimate2: ''
            }
          }
        };

        const result = estimatesQuery.getEstimateSetupNavigationUrl(updatedState);
        expect(result).toEqual('/estimate-setup');
      });
    });

    it('getSelectedPhysicalDrawing() should return the selected physical drawing', () => {
      storeState.estimates.selectedId = "PRODUCT-BBB";
      storeState.selectedPhysicalDrawingId = "drawing2";
      const result = estimatesQuery.getSelectedPhysicalDrawing(storeState);
      expect(result).toEqual(<any>{ id: 'drawing2', name: 'name-drawing2' });
    });

    it('getSelectedPhysicalDrawingId() should return the selected physical drawing id', () => {
      const result = estimatesQuery.getSelectedPhysicalDrawingId(storeState);
      expect(result).toEqual('drawing2');
    });

    it('getSelectedEstimate() should return the selected estimate', () => {
      const result = estimatesQuery.getSelectedEstimate(storeState);
      const selId = getEstimatesId(result);

      expect(selId).toBe('PRODUCT-BBB');
    });

    it('getSelectedEstimatePhysicalDrawings should return the physical drawings of the selected estimate', () => {
      const result = estimatesQuery.getSelectedEstimatePhysicalDrawings(storeState);
      expect(result).toEqual(<any>[
        { id: 'drawing1', name: 'name-drawing1' },
        { id: 'drawing2', name: 'name-drawing2' }
      ]);
    });

    it('getSelectedEstimatePhysicalDrawings should return empty array if no physical drawings', () => {
      storeState.estimates.selectedId = "PRODUCT-AAA";
      const result = estimatesQuery.getSelectedEstimatePhysicalDrawings(storeState);

      expect(result).toEqual([]);
    });

    it('getSelectedEstimatePhysicalDrawings should return empty array if selected estimate is not defined', () => {
      storeState.estimates.selectedId = undefined;
      const result = estimatesQuery.getSelectedEstimatePhysicalDrawings(storeState);

      expect(result).toEqual([]);
    });

    it("getLoaded() should return the current 'loaded' status", () => {
      const result = estimatesQuery.getLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getSelectedEstimateLoaded() should return the current 'selectedEstimateLoaded' status", () => {
      const result = estimatesQuery.getSelectedEstimateLoaded(storeState);

      expect(result).toBe(true);
    });

    it("getError() should return the current 'error' storeState", () => {
      const result = estimatesQuery.getError(storeState);

      expect(result).toBe(ERROR_MSG);
    });

    it('getCurrency() should return the currency of the selected estimate', () => {
      const results = estimatesQuery.getCurrency(storeState);

      expect(results).toBe(Currency.USD);
    });

    it('getCurrentStatus() should return the currentStatus', () => {
      const currentStatus = estimatesQuery.getCurrentStatus(storeState);
      const result = currentStatus('PRODUCT-AAA');
      expect(result).toEqual(draft);
    });

    it('getCurrentStatus() should return empty string in case the estimate is not found', () => {
      const currentStatus = estimatesQuery.getCurrentStatus(storeState);
      const result = currentStatus('id112');
      expect(result).toEqual('');
    });

    it('getCurrentLaborUnits should return labor units', () => {
      const result = estimatesQuery.getCurrentLaborUnits(storeState);
      expect(result).toBe(LaborUnits.TrimbleLabor);
    })

    it('getIsFinalPricingLoaded() return true when the final pricing has been set on an estimate', () => {
      const isFinalPricingLoaded = estimatesQuery.getIsFinalPricingLoaded(storeState);
      const result = isFinalPricingLoaded('PRODUCT-AAA');
      expect(result).toEqual(true);
    });

    it('getIsFinalPricingLoaded() return false when the final pricing has not been set on an estimate', () => {
      const isFinalPricingLoaded = estimatesQuery.getIsFinalPricingLoaded(storeState);

      const result = isFinalPricingLoaded('PRODUCT-BBB');
      expect(result).toEqual(false);
    });

    it('getIsFinalPricingLoaded() should return undefined in case the estimate is not found', () => {
      const isFinalPricingLoaded = estimatesQuery.getIsFinalPricingLoaded(storeState);
      const result = isFinalPricingLoaded('estimateId');
      expect(result).toEqual(undefined);
    });

    it('getIsFinalPricingLoaded() should return undefined in case the isFinalPricingLoaded is undefined', () => {
      const isFinalPricingLoaded = estimatesQuery.getIsFinalPricingLoaded(storeState);
      const result = isFinalPricingLoaded('PRODUCT-CCC');
      expect(result).toEqual(undefined);
    });
  });
});
