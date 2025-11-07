import '@hcworkspace/shared/testing/utilities/jest-extensions';

jest.mock('jspdf', () => ({}));
jest.mock('pdfjs-dist', () => ({}));
jest.mock('@hcworkspace/livecount/signalr/data-access', () => ({}));
