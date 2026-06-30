import '@hcworkspace/shared/testing/utilities/jest-extensions';

jest.mock('devextreme-aspnet-data-nojquery', () => ({ createStore: jest.fn() }));
