import { TestBed } from "@angular/core/testing";
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AssemblyTakeoffService } from "./assembly-takeoff.service";
import { AssemblyTakeoffConfig } from "../config/assembly-takeoff.config";


describe('AssemblyTakeoffService', () => {
  
    beforeEach(() => {
        const configStub = {};

        TestBed.configureTestingModule({
            imports: [HttpClientTestingModule],
            providers: [
              AssemblyTakeoffService,
              { provide: AssemblyTakeoffConfig, useFactory: () => configStub }
            ],
          });
        });
      
        it('should be created', () => {
          const service: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
          expect(service).toBeTruthy();
        });
        describe('calculateLengthCountAssemblyPriceLabor', () => {
            it('should make an API version 2.0 request to calculate price/labor information with the specified assembly line item details', () => {
              const config = TestBed.inject(AssemblyTakeoffConfig);
              config.estimateLineItemURIV2 = 'http://estimatelineitem.service';
        
              const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
              const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
              let resultResponse: any;
              subject
                .calculateLengthCountAssemblyPriceLabor(1,2, [<any>{
                    unitPrice: 1,
                    laborHours: 2,
                    measureType: null,
                    priceQuantity: 0,
                    laborQuantity: 0,
                    totalQuantity: 1
                }])
                .subscribe((result) => (resultResponse = result));
        
              const request = httpTestingController.expectOne(
                'http://estimatelineitem.service/assemblylineitem/calculate-pricelabor'
              );
              const expectedResult = <any>{};
              request.flush(expectedResult);
        
              expect(resultResponse).toBeDefined();
        
              expect(request.request.method).toEqual('POST');
            });
          });

          describe('assemblyItemExists', () => {
            it('should check for duplicate assembly item description', () => {
              const config = TestBed.inject(AssemblyTakeoffConfig);
              config.estimateLineItemURI = 'http://estimatelineitem.service';
        
              const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
              const subject: AssemblyTakeoffService = TestBed.inject(AssemblyTakeoffService);
        
              let emittedResult = null;
              subject.assemblyItemExists('estimate-id', 'item-description').subscribe((result) => (emittedResult = result));
        
              const expectedUrl =
                config.estimateLineItemURI +
                '/assemblylineitem/records/exists?estimateId=estimate-id&itemDescription=item-description';
        
              const request = httpTestingController.expectOne(expectedUrl);
              expect(request.request.method).toEqual('GET');
              request.flush('true');
              expect(emittedResult).toBeTruthy();
            });
          });
});

