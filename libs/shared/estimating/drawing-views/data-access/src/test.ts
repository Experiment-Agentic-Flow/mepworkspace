import '@hcworkspace/shared/testing/utilities/jest-extensions';


jest.mock('ngrx-signalr', () => ({
 createSignalRHub: jest.fn().mockImplementation((hub) => {
   return {
     ...hub,
     type: '@ngrx/signalr/createHub',
   };
 }),
}));
