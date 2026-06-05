import { setupZoneTestEnv } from 'jest-preset-angular/setup-env/zone';

setupZoneTestEnv();

// Mock HTMLCanvasElement.getContext for jsdom (canvas npm package not installed).
HTMLCanvasElement.prototype.getContext = jest.fn().mockReturnValue({
  measureText: jest.fn().mockReturnValue({ width: 0 }),
  fillText: jest.fn(),
  clearRect: jest.fn(),
  fillRect: jest.fn(),
  strokeRect: jest.fn(),
  beginPath: jest.fn(),
  moveTo: jest.fn(),
  lineTo: jest.fn(),
  stroke: jest.fn(),
  fill: jest.fn(),
}) as any;
