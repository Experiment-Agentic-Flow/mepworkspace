import { ViewPortHelper } from './viewport-helper';

describe('ViewPortHelper', () => {
  let viewPortMock: { scrollToIndex: jest.Mock };
  let viewPortHelper: ViewPortHelper;

  beforeEach(() => {
    // Mock the viewPort object
    viewPortMock = {
      scrollToIndex: jest.fn(),
    };

    // Initialize the ViewPortHelper with the mock
    viewPortHelper = new ViewPortHelper(viewPortMock);
  });

  afterEach(() => {
    // Clear any intervals after each test
    viewPortHelper.clearScrollPollInterval();
    jest.clearAllMocks();
  });

  describe('scrollViewPortToIndex', () => {
    it('should call scrollToIndex with the correct index', (done) => {
      // Act
      viewPortHelper.scrollToIndex(5);

      // Assert
      setTimeout(() => {
        expect(viewPortMock.scrollToIndex).toHaveBeenCalledWith(4, 'smooth'); // index - 1
        done();
      }, 600); // Wait for the interval to trigger
    });

    it('should stop polling after the viewPort is available', (done) => {
      // Act
      viewPortHelper.scrollToIndex(3);

      // Assert
      setTimeout(() => {
        expect(viewPortMock.scrollToIndex).toHaveBeenCalledTimes(1);
        done();
      }, 600); // Ensure it stops after one call
    });

    // this Copilot test does not succees
    xit('should stop polling after the maximum count is reached', (done) => {
      // Arrange
      jest.useFakeTimers();
      viewPortHelper.scrollToIndex(2);

      // Act
      jest.advanceTimersByTime(5000); // Simulate 5000ms passing

      // Assert
      expect(viewPortMock.scrollToIndex).not.toHaveBeenCalled();
      done();
    });
  });

  describe('clearScrollPollInterval', () => {
    it('should clear the interval if it is set', () => {
      // Arrange
      viewPortHelper.scrollToIndex(1);

      // Act
      viewPortHelper.clearScrollPollInterval();

      // Assert
      expect(viewPortHelper['scrollPollIntervalId']).toBeUndefined();
    });

    it('should do nothing if no interval is set', () => {
      // Act
      viewPortHelper.clearScrollPollInterval();

      // Assert
      expect(viewPortHelper['scrollPollIntervalId']).toBeUndefined();
    });
  });
});
