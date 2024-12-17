// This file is required by karma.conf.js and loads recursively all the .spec and framework files
import '@hcworkspace/shared/testing/utilities/jest-extensions';


jest.mock('ngrx-signalr', () => ({
 createSignalRHub: jest.fn().mockImplementation((hub) => {
   return {
     ...hub,
     type: '@ngrx/signalr/createHub',
   };
 }),
}));
