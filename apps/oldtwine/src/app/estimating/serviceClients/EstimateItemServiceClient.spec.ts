// import { HttpClientModule, HttpClient, HttpRequest } from "@angular/common/http"
// import { Location } from '@angular/common'
// // Testing stuffs provided by Angular
// import { TestBed, async, inject } from "@angular/core/testing"
// import { HttpClientTestingModule, HttpTestingController } from "@angular/common/http/testing"
// // Location needs it
// import { RouterTestingModule } from "@angular/router/testing"

// import { ApiWadl, ApiEntry } from "./ApiWadl"
// import { EstimateItemServiceClient } from "./EstimateItemServiceClient"
// import { Estimate } from '../spreadsheet/data/Estimate'
// import { EstimateItem } from '../spreadsheet/data/EstimateItem';

// // See this for testing HttpClient: 
// // https://medium.com/spektrakel-blog/angular-testing-snippets-httpclient-d1dc2f035eb8
// // https://medium.com/netscape/testing-with-the-angular-httpclient-api-648203820712
// // https://alligator.io/angular/testing-httpclient/
// describe(EstimateItemServiceClient.name, () => {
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
//                 EstimateItemServiceClient
//             ]
//         });

//         location = TestBed.get(Location);
//     });

//     // Test controller intercepts HTTP calls, hence you need to mock their responses, and no need to run API on your box.
//     afterEach(inject([HttpTestingController], (backend: HttpTestingController) => {
//         backend.verify();
//     }));

//     // Inject what we need and run the test async
//     it("should get estimateItems using HttpClient", async(inject([HttpClient, HttpTestingController],
//         (http: HttpClient, backend: HttpTestingController) => {
//             // Set up some estimates that we need to check
//             const estimateItems = createEstimateItems();

//             const url = "https://localhost:44321/api/estimating/estimates";

//             // Make a request
//             http.get(url).subscribe(
//                 data => {
//                     // Verify response when ready
//                     var array = data as EstimateItem[];
//                     expect(array.length).toEqual(1);
//                     expect(array[0].id).toEqual(estimateItems[0].id);
//                 });

//             // flush is required to complete the request
//             backend.expectOne({
//                 url: url,
//                 method: "GET"
//             }).flush(estimateItems);
//         })));

//     // Replace HttpClient w/ EstimateItemServiceClient to inject
//     it("should get estimateItems using EstimateItemServiceClient", async(inject([EstimateItemServiceClient, HttpTestingController],
//         (client: EstimateItemServiceClient, backend: HttpTestingController) => {
//             const estimateItems = createEstimateItems();

//             client.get().subscribe(
//                 data => {
//                     expect(data.length).toEqual(1);
//                     expect(data[0].description).toEqual(estimateItems[0].description);
//                 });

//             backend.expectOne((req: HttpRequest<any>) => {
//                     // Here the URL is partial
//                     // req has null body and json request type
//                 const expected =
//                         location.prepareExternalUrl(`${client.api}/${client.baseRequestUri}`);
//                     return req.url === expected;
//                 }
//             ).flush(estimateItems);
//         })));

//     // Inject EstimateServiceClient to get its functions
//     // See example of _Estimating.DomainModel.tst
//     it("should match API WADL", inject([EstimateItemServiceClient],
//         (client: EstimateItemServiceClient) => {
//             // Setup API details
//             // TODO: Generate WADL as Typescrit from .Api project using a tool (build/read for unit test, and delete after)
//             // Or find way to read it as JSON file
//             const wadl = new ApiWadl("EstimateItemController");

//             let apiEntry = new ApiEntry("GetAllForEstimate");
//             apiEntry.routes = ["estimate"];
//             apiEntry.parameters.push("estimateId");
//             wadl.apiEntries.push(apiEntry);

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

// function createEstimateItems() {
//     const estimateItems = new Array<EstimateItem>();
//     estimateItems.push(new EstimateItem(1));
//     return estimateItems;
// }
