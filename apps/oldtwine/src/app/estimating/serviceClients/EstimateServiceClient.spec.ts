// import { HttpClientModule, HttpClient, HttpRequest } from "@angular/common/http"
// import { Location } from '@angular/common'
// // Testing stuffs provided by Angular
// import { TestBed, async, inject } from "@angular/core/testing"
// import { HttpClientTestingModule, HttpTestingController } from "@angular/common/http/testing"
// // Location needs it
// import { RouterTestingModule } from "@angular/router/testing"

// import { ApiWadl, ApiEntry } from "./ApiWadl"
// import { EstimateServiceClient } from "./EstimateServiceClient"
// import { Estimate } from '../spreadsheet/data/Estimate';

// // See this for testing HttpClient: 
// // https://medium.com/spektrakel-blog/angular-testing-snippets-httpclient-d1dc2f035eb8
// // https://medium.com/netscape/testing-with-the-angular-httpclient-api-648203820712
// // https://alligator.io/angular/testing-httpclient/

// describe(EstimateServiceClient.name, () => {
//     let location: Location;

//     beforeEach(() => {
//         // Set up what need to be injected
//         TestBed.configureTestingModule({
//             imports: [
//                 HttpClientModule,
//                 HttpClientTestingModule,
//                 RouterTestingModule
//             ],
//             providers: [
//                 EstimateServiceClient
//             ]
//         });

//         location = TestBed.get(Location);
//     });

//     // Test controller intercepts HTTP calls, hence you need to mock their responses, and no need to run API on your box.
//     afterEach(inject([HttpTestingController], (backend: HttpTestingController) => {
//         backend.verify();
//     }));

//     // Inject what we need and run the test async
//     it("should get estimates using HttpClient", async(inject([HttpClient, HttpTestingController],
//         (http: HttpClient, backend: HttpTestingController) => {
//             // Set up some estimates that we need to check
//             const estimates = createEstimates();

//             const url = "https://localhost:44321/api/estimating/estimates";

//             // Make a request
//             http.get(url).subscribe(
//                 data => {
//                     // Verify response when ready
//                     var array = data as Estimate[];
//                     expect(array.length).toEqual(1);
//                     expect(array[0].id).toEqual(estimates[0].id);
//                 });

//             // flush is required to complete the request
//             backend.expectOne({
//                 url: url,
//                 method: "GET"
//             }).flush(estimates);
//         })));

//     // Replace HttpClient w/ EstimateServiceClient to inject
//     it("should get estimates using EstimateServiceClient", async(inject([EstimateServiceClient, HttpTestingController],
//         (client: EstimateServiceClient, backend: HttpTestingController) => {
//             const estimates = createEstimates();

//             client.get().subscribe(
//                 data => {
//                     expect(data.length).toEqual(1);
//                     expect(data[0].name).toEqual(estimates[0].name);
//                 });

//             backend.expectOne((req: HttpRequest<any>) => {
//                     // Here the URL is partial
//                     // req has null body and json request type
//                 const expected =
//                         location.prepareExternalUrl(`${client.api}/${client.baseRequestUri}`);
//                     return req.url === expected;
//                 }
//             ).flush(estimates);
//         })));

//     // Inject EstimateServiceClient to get its functions
//     // See example of _Estimating.DomainModel.tst
//     it("should match API WADL", inject([EstimateServiceClient],
//         (client: EstimateServiceClient) => {
//             // Setup API details
//             // TODO: Generate WADL as Typescrit from .Api project using a tool (build/read for unit test, and delete after)
//             // Or find way to read it as JSON file
//             const wadl = new ApiWadl("EstimateController");

//             let apiEntry = new ApiEntry("GetEstimateForSpreadsheet");
//             apiEntry.routes = ["{id:int}/spreadsheet"];

//             apiEntry.parameters.push("id");
//             wadl.apiEntries.push(apiEntry);

//             apiEntry = new ApiEntry("ImportWinEstXmlEstimate");
//             apiEntry.routes = ["winestxml"];

//             // Verify each function in the client
//             wadl.apiEntries.forEach(entry => {
//                 const func = client[entry.tsName];
//                 expect(func).toBeDefined();

//                 const strFunc = func.toString();
//                 // It must match parameters and use route as expected
//                 expect(entry.matchParameters(strFunc)).toBeTruthy();
//                 expect(entry.useRoute(strFunc)).toBeTruthy();
//             });
//         }));
// });

// function createEstimates() {
//     const estimates = new Array<Estimate>();
//     estimates.push(new Estimate(1, "Untitled Estimate 1"));
//     return estimates;
// }
