import { TestBed } from "@angular/core/testing";
import { HcuiEstimateExportApiService } from "./hcui-estimate-export-api.service";
import { MockService } from "ng-mocks";
import { EstimateExportFacade } from "../+state/estimate-export.facade";

describe('HcuiEstimateExportApiService', () => {
    beforeEach(() => {
      const estimateExportFacade = MockService(EstimateExportFacade);    

      TestBed.configureTestingModule({
        providers: [
          HcuiEstimateExportApiService,
          { provide: EstimateExportFacade, useValue: estimateExportFacade }
        ],
      });
    });
  
    describe('exportEstimate$', () => {
      it('should call export estimate on the estimateExportFacade', () => {     
        const estimateExportFacade = TestBed.inject(EstimateExportFacade);
        jest.spyOn(estimateExportFacade, 'exportEstimate');
        const subject = TestBed.inject(HcuiEstimateExportApiService);
      
        subject.exportEstimate({id: "123456"} as any);
  
        expect(estimateExportFacade.exportEstimate).toHaveBeenCalledWith({id: "123456"})
      });
    });

   
  });
  