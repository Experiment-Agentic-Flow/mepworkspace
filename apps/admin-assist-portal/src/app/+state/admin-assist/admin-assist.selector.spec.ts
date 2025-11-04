import { DistributorsSummary } from "../../models/distributors-summary.model";
import { SummaryCounters } from "../../models/summary-counters.model";
import { AdminAssistState } from "./admin-assist.reducer";
import { adminAssistQuery } from "./admin-assist.selector";

describe('AdminAssistSelectors', () => {
  let storeState: {
    adminAssist: AdminAssistState;
  };

  let mockDistributorsSummary = {
    lastRefreshedDateTimeUtc: new Date().toString(),
    summaryCounters: [
      { counterType: 'TotalDistributors', counterValue: 150 },
      { counterType: 'ActiveDistributors', counterValue: 120 },
      { counterType: 'InactiveDistributors', counterValue: 30 }
    ] as Array<SummaryCounters>
  } as DistributorsSummary;

  beforeEach(() => {
    storeState = {
      adminAssist: <any> {
        distributorsSummary: undefined
      }
    };
  });

  describe('getDistributorsSummary()', () => {
    it('should return the distributorsSummary object from store', () => {
      storeState.adminAssist.distributorsSummary = mockDistributorsSummary;

      const result = adminAssistQuery.getDistributorsSummary(storeState);
      expect(result).toEqual(mockDistributorsSummary);
    });

    [undefined, null].forEach((value) => {
      it(`should return ${value} if distributorsSummary is ${value} in store`, () => {
        storeState.adminAssist.distributorsSummary = value;

        const result = adminAssistQuery.getDistributorsSummary(storeState);
        expect(result).toEqual(value);
      });
    });
  });
})