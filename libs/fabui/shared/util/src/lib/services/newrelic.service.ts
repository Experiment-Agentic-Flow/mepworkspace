import { GeneralHelper } from '@hcworkspace/fabui/shared/util';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

export class NewRelicService {
  static logEvent(
    sessionToken: SessionToken,
    level: 'error' | 'warn' | 'info',
    className: string,
    methodName: string,
    message: string,
    error?: any
  ): boolean {
    GeneralHelper.devConsoleLog(message, error);

    const newRelic = (window as any).newrelic;
    if (newRelic) {
      const logInfo = {
        level: level,
        customAttributes: {
          tiduuid: sessionToken.uuid,
          email: sessionToken.email,
          className: className,
          methodName: methodName,
          errorMessage: error?.message,
          errorStack: error?.stack,
          errorStatus: error?.response?.status,
        },
      };
      newRelic.log(message, logInfo);
      return true;
    }

    GeneralHelper.devConsoleLogError('New Relic agent not found');
    return false;
  }
}
