import '@hcworkspace/shared/testing/utilities/jest-extensions';
import 'jest-canvas-mock';

jest.mock('@hcworkspace/shared/estimating/graphical-takeoff/wasm', () => ({
  __esModule: true,
  default: jest.fn().mockResolvedValue({}),
  findOrthogonalPath: jest.fn().mockImplementation(function (
    start_x: number,
    start_y: number,
    end_x: number,
    end_y: number,
    avoidance_areas_flat: Float32Array,
    avoidance_areas_lengths: Int32Array
  ) {
    // mock implementation returns the start and end points as the path, ignoring avoidance areas for simplicity
    return new Float32Array([start_x, start_y, end_x, end_y]);
  }),
}));
