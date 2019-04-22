// import { CostLibraryCreationLogic } from "app/libraries/cost/CostLibraryCreationLogic";
// import { EstimateServiceClient } from "app/estimating/serviceClients/EstimateServiceClient";

// describe(CostLibraryCreationLogic.name,
//     () => {
//         let service: EstimateServiceClient;

//         it("can go to step 1 to 2",
//             () => {
//                 const subject = new CostLibraryCreationLogic(service);
//                 subject.next();
//                 expect(subject.step).toBe(2);
//             });
//         it("can get back from 2 to 1",
//             () => {
//                 const subject = new CostLibraryCreationLogic(service);
//                 subject.next();
//                 subject.previous();
//                 expect(subject.step).toBe(1);
//             });

//         it("can create cost library with default values",
//             () => {
//                 const subject = new CostLibraryCreationLogic(service);
//                 expect(subject.step).toBe(1);
//                 expect(subject.name.value).toBeUndefined();
//                 expect(subject.name.hasError).toBeFalsy();
//             });

//         it("can create cost library with any alphanumeric chars",
//             () => {
//                 const subject = new CostLibraryCreationLogic(service);
//                 const alphaNumeric = "abcdefghijklmnopqrstuvwxyz0123456789~!@#$%^&*()_+|}{:?><"
//                 subject.next();
//                 subject.name.value = alphaNumeric;
//                 subject.validateNameKey();
//                 expect(subject.name.errorCode).toBeFalsy();
//                 expect(subject.createButtonDisabled).toBeFalsy();
//             });

//         it("can't create cost library w/o name",
//             () => {
//                 const subject = new CostLibraryCreationLogic(service);
//                 subject.next();
//                 subject.name.value = "";
//                 subject.validateNameKey();
//                 expect(subject.name.errorCode).toBeTruthy();
//                 expect(subject.createButtonDisabled).toBeTruthy();
//             });

//         it("can't create cost library with less than 3 char length",
//             () => {
//                 const subject = new CostLibraryCreationLogic(service);
//                 subject.next();
//                 subject.name.value = "AB";
//                 subject.validateNameKey();
//                 expect(subject.name.errorCode).toBeTruthy();
//                 expect(subject.createButtonDisabled).toBeTruthy();
//             });

//         it("can't create cost library with more than 100 char length",
//             () => {
//                 const subject = new CostLibraryCreationLogic(service);
//                 const maxLength = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789~!@#$%^&*()_+|}{:?><abcdefghijklmnopqrs"
//                 subject.next();
//                 subject.name.value = maxLength;
//                 subject.validateNameKey();
//                 expect(subject.name.errorCode).toBeTruthy();
//                 expect(subject.createButtonDisabled).toBeTruthy();
//             });
//     });
