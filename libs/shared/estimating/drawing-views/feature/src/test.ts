import '@hcworkspace/shared/testing/utilities/jest-extensions';
HTMLCanvasElement.prototype.getContext = jest.fn(); //gets rid of the HTMLCanvasElement error
