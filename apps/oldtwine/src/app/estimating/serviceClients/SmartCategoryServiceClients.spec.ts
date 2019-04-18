// import { HttpClientModule, HttpRequest } from "@angular/common/http"
// import { Location } from '@angular/common'
// // Testing stuffs provided by Angular
// import { TestBed, async, inject } from "@angular/core/testing"
// import { HttpClientTestingModule, HttpTestingController } from "@angular/common/http/testing"
// // Location needs it
// import { RouterTestingModule } from "@angular/router/testing"

// import { SmartCategoryQuestionServiceClient, systemQuestionNames } from "./SmartCategoryServiceClients"
// import { SmartCategoryQuestionDto } from '../../estimating/dto/SmartCategoryQuestion';
// import { SmartCategoryFieldType } from '../../estimating/dto/SmartCategoryFieldType';
// import { EstimateDto } from '../../estimating/dto/Estimate';

// describe(SmartCategoryQuestionServiceClient.name,
//     () => {
//         let location: Location;

//         beforeEach(() => {
//             // Set up what need to be injected
//             TestBed.configureTestingModule({
//                 imports: [
//                     HttpClientModule,
//                     HttpClientTestingModule,
//                     RouterTestingModule
//                 ],
//                 providers: [
//                     SmartCategoryQuestionServiceClient
//                 ]
//             });

//             location = TestBed.get(Location);
//         });

//         // Test controller intercepts HTTP calls, hence you need to mock their responses, and no need to run API on your box.
//         afterEach(inject([HttpTestingController],
//             (backend: HttpTestingController) => {
//                 backend.verify();
//             }));

//         it("should get default questions", async(inject([SmartCategoryQuestionServiceClient, HttpTestingController],
//             (client: SmartCategoryQuestionServiceClient, backend: HttpTestingController) => {
//                 const entityType = EstimateDto.typeId;
//                 const items = [<SmartCategoryQuestionDto>{ name: systemQuestionNames.estimateType, fieldType: SmartCategoryFieldType.MultipleChoice, entityType: EstimateDto.typeId }];

//                 client.getByType(entityType).subscribe(
//                     data => {
//                         var array = data as SmartCategoryQuestionDto[];
//                         expect(array.length).toEqual(1);
//                     });

//                 backend.expectOne((req: HttpRequest<any>) => {
//                     // Here the URL is partial
//                     // req has null body and json request type
//                     const expected =
//                         location.prepareExternalUrl(`${client.api}/${client.baseRequestUri}/getbytype?entityType=${entityType}`);
//                     return req.url === expected;
//                 }
//                 ).flush(items);
//             })));
//     });
