import { environment as localEnvironment } from './environment';
import { environment as devEnvironment } from './environment.dev';
import { IEnvironment } from './ienvironment';

export const environment: IEnvironment = {
  ...devEnvironment,
  productId: localEnvironment.productId,
  tpaasUrl: localEnvironment.tpaasUrl,
  redirectUrl: localEnvironment.redirectUrl,
  clientIdQ: localEnvironment.clientIdQ,
  consumerKey: localEnvironment.consumerKey,
  logoutUrl: localEnvironment.logoutUrl,
};
