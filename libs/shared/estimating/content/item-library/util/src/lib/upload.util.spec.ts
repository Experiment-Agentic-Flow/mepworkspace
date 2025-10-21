import { calculateTimeRemaining } from './upload.util';

describe('calculateTimeRemaining', () => {
  beforeAll(() => {
    const fixedTime = new Date('2024-01-01T00:00:00Z').getTime();
    jest.spyOn(Date.prototype, 'getTime').mockImplementation(() => fixedTime);
  });

  afterAll(() => {
    jest.restoreAllMocks();
  });

  it('should calculate the correct time remaining', () => {
    const uploadStartTime = new Date('2024-01-01T00:00:00Z').getTime() - 5000; // 5 seconds ago
    const loadedBytes = 500;
    const bytesTotal = 5000;
    const expectedTimeRemaining = 1; // 1 minute

    const timeRemaining = calculateTimeRemaining(loadedBytes, bytesTotal, uploadStartTime);

    expect(timeRemaining).toEqual(expectedTimeRemaining);
  });

  it('should handle zero loadedBytes correctly', () => {
    const uploadStartTime = new Date().getTime();
    const loadedBytes = 0;
    const bytesTotal = 1000;
    const expectedTimeRemaining = 0; // 0 minutes, as no progress

    const timeRemaining = calculateTimeRemaining(loadedBytes, bytesTotal, uploadStartTime);

    expect(timeRemaining).toEqual(expectedTimeRemaining);
  });

  it('should handle same loadedBytes and bytesTotal correctly', () => {
    const uploadStartTime = new Date().getTime();
    const loadedBytes = 1000;
    const bytesTotal = 1000;
    const expectedTimeRemaining = 0; // 0 minutes, as upload is complete

    const timeRemaining = calculateTimeRemaining(loadedBytes, bytesTotal, uploadStartTime);

    expect(timeRemaining).toEqual(expectedTimeRemaining);
  });

  it('should return a rounded number of minutes', () => {
    const uploadStartTime = new Date().getTime() - 30000; // 30 seconds ago
    const loadedBytes = 500;
    const bytesTotal = 1500;
    const expectedTimeRemaining = 1; // 1 minute, rounding up

    const timeRemaining = calculateTimeRemaining(loadedBytes, bytesTotal, uploadStartTime);

    expect(timeRemaining).toEqual(expectedTimeRemaining);
  });
});
