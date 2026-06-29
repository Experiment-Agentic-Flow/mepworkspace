import '@hcworkspace/shared/testing/utilities/jest-extensions';

jest.mock('dayjs', () => {
  const secondsInDay = 86_400;
  const secondsInHour = 3_600;
  const secondsInMinute = 60;

  return {
    __esModule: true,
    extend: jest.fn(),
    duration: jest.fn((seconds: number) => ({
      asDays: jest.fn(() => seconds / secondsInDay),
      hours: jest.fn(() => Math.floor((seconds % secondsInDay) / secondsInHour)),
      minutes: jest.fn(() => Math.floor((seconds % secondsInHour) / secondsInMinute)),
    })),
  };
});
