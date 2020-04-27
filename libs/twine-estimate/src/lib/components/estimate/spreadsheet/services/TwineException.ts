export interface IExceptionLogger {
    logException(ex: any): void;
    logHttpResult(oResult: any): void;
}

// Simple logger to console for unit test
// TODO: Merge w/ Logger in future?
export class ConsoleLogger implements IExceptionLogger {
    logException(ex: any): void {
        console.log(ex);
    }

    logHttpResult(oResult: any): void {
        console.log(oResult);
    }
}

// Just a wrapper for wemiException (for now)
export class TwineException {
    static logException(ex: any): void {
        TwineException.logger.logException(ex);
    }

    static logHttpResult(oResult: any): void {
        TwineException.logger.logHttpResult(oResult);
    }

    // App must call it to set logger for browser
    static setLogger(value: IExceptionLogger ) {
        TwineException.logger = value;
    }

    private static logger = new ConsoleLogger();
}