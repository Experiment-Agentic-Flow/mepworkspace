// import { HttpClientModule, HttpRequest } from "@angular/common/http"
// import { Location } from '@angular/common'
// // Testing stuffs provided by Angular
// import { TestBed, async, inject } from "@angular/core/testing"
// import { HttpClientTestingModule, HttpTestingController } from "@angular/common/http/testing"
// // Location needs it
// import { RouterTestingModule } from "@angular/router/testing"

// import { UserSettingsServiceClient } from "./UserSettingsServiceClient"
// import { UserSettingsDto } from '../../../../src/common/dto/UserSettings'

// describe(UserSettingsServiceClient.name,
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
//                     UserSettingsServiceClient
//                 ]
//             });

//             location = TestBed.get(Location);
//         });

//         // Test controller intercepts HTTP calls, hence you need to mock their responses, and no need to run API on your box.
//         afterEach(inject([HttpTestingController],
//             (backend: HttpTestingController) => {
//                 backend.verify();
//             }));

//         it("should get default user settings", async(inject([UserSettingsServiceClient, HttpTestingController],
//             (client: UserSettingsServiceClient, backend: HttpTestingController) => {
//                 const userSettings = [<UserSettingsDto>{ email: "user@example.com", data: "{}" }];
//                 client.getCurrent().subscribe(
//                     data => {
//                         var array = data as UserSettingsDto[];
//                         expect(array.length).toEqual(1);
//                         expect(array[0].email).toEqual(userSettings[0].email);
//                     });

//                 backend.expectOne((req: HttpRequest<any>) => {
//                         // Here the URL is partial
//                         // req has null body and json request type
//                         const expected =
//                             location.prepareExternalUrl(`${client.api}/${client.baseRequestUri}/current`);
//                         return req.url === expected;
//                     }
//                 ).flush(userSettings);
//             })));
//     });
