//import { environment } from "apps/twineui/src/environments/environment";

export interface IExceptionLogger {
    logException(ex: any, showAlert: boolean): void;
    // Maybe someday
    // logHttpResult(oResult: any): void;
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
  
    // Maybe someday
    //logHttpResult(oResult: any): void {
    //  console.log(oResult);
    //}
  }
  
  // Just a wrapper for wemiException (for now)
  // Drop it if no longer needed
  export class TwineException {
    private static logger = new ConsoleLogger();
    static environment_env = localStorage.getItem('environment_env');
    static logException(ex: any, showAlert = false): void {
      TwineException.logger.logException(ex, showAlert);
    }
  
    // Maybe someday
    //static logHttpResult(oResult: any): void {
    //  TwineException.logger.logHttpResult(oResult);
    //}
  
    // App must call it to set logger for browser
    // Maybe someday
    //static setLogger(value: IExceptionLogger) {
    //  TwineException.logger = value;
    //}
  }
  