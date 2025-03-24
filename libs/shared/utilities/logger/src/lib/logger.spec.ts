import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { Logger, LOGGER_CONFIG, LoggerConfig } from './logger';

describe('Logger', () => {
  let config: LoggerConfig;
  let logger: Logger;

  beforeEach(() => {
    config = MockService(LOGGER_CONFIG);

    TestBed.configureTestingModule({
      providers: [{ provide: LOGGER_CONFIG, useFactory: () => config }],
    });
  });

  describe('log', () => {
    it('should take the log method from config if the method is defined', () => {
      config = {
        log: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        debug: jest.fn(),
      };

      logger = TestBed.inject(Logger);
      logger.log('test');

      expect(config.log).toHaveBeenCalledWith('test');
    });

    [
      {
        warn: jest.fn(),
        error: jest.fn(),
        debug: jest.fn(),
      },
      undefined,
    ].forEach((config) => {
      it('should take the console.log method when the method is not defined in config', () => {
        config = config;
        jest.spyOn(console, 'log').mockImplementation();

        logger = TestBed.inject(Logger);
        logger.log('test');

        expect(console.log).toHaveBeenCalledWith('test');
      });
    });
  });

  describe('warn', () => {
    it('should take the warn method from config if the method is defined', () => {
      config = {
        log: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        debug: jest.fn(),
      };

      logger = TestBed.inject(Logger);
      logger.warn('test');

      expect(config.warn).toHaveBeenCalledWith('test');
    });

    [
      {
        log: jest.fn(),
        error: jest.fn(),
        debug: jest.fn(),
      },
      undefined,
    ].forEach((config) => {
      it('should take the console.warn method when the method is not defined in config', () => {
        config = config;
        jest.spyOn(console, 'warn').mockImplementation();

        logger = TestBed.inject(Logger);
        logger.warn('test');

        expect(console.warn).toHaveBeenCalledWith('test');
      });
    });
  });

  describe('error', () => {
    it('should take the error method from config if the method is defined', () => {
      config = {
        log: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        debug: jest.fn(),
      };

      logger = TestBed.inject(Logger);
      logger.error('test');

      expect(config.error).toHaveBeenCalledWith('test');
    });

    [
      {
        log: jest.fn(),
        warn: jest.fn(),
        debug: jest.fn(),
      },
      undefined,
    ].forEach((config) => {
      it('should take the console.error method when the method is not defined in config', () => {
        config = config;
        jest.spyOn(console, 'error').mockImplementation();

        logger = TestBed.inject(Logger);
        logger.error('test');

        expect(console.error).toHaveBeenCalledWith('test');
      });
    });
  });

  describe('debug', () => {
    it('should take the debug method from config if the method is defined', () => {
      config = {
        log: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
        debug: jest.fn(),
      };

      logger = TestBed.inject(Logger);
      logger.debug('test');

      expect(config.debug).toHaveBeenCalledWith('test');
    });

    [
      {
        log: jest.fn(),
        warn: jest.fn(),
        error: jest.fn(),
      },
      undefined,
    ].forEach((config) => {
      it('should take the console.debug method when the method is not defined in config', () => {
        config = config;
        jest.spyOn(console, 'debug').mockImplementation();

        logger = TestBed.inject(Logger);
        logger.debug('test');

        expect(console.debug).toHaveBeenCalledWith('test');
      });
    });
  });
});
