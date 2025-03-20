export interface IExceptionLogger {
    logException(ex: any, showAlert: boolean): void;
  }
  
  // Simple logger to console for unit test
  // TODO: May use whatever loggers available in MEP/monorepo
  export class ConsoleLogger implements IExceptionLogger {
    logException(ex: any, showAlert: boolean): void {
      console.log("TwnEx", ex);

      if (showAlert && TwineException.environment_env === "dev") {
         alert("TwineException:\r\n" + JSON.stringify(ex));
      }
    }
  }
  
  // Just a wrapper for wemiException (for now)
  // Drop it if no longer needed
  export class TwineException {
    private static logger = new ConsoleLogger();
    static environment_env = localStorage.getItem('environment_env');
    static logException(ex: any, showAlert = false): void {
      TwineException.logger.logException(ex, showAlert);
    }
  }
  