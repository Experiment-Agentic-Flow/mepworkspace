export interface IEnvironment {
  readonly production: boolean;
  readonly supplyLogic_URI: string;
  readonly viewProject_URI: string;
  readonly createEvent_URI: string;
  readonly cableLogic_URI: string;
  readonly loadLogic_URI: string;
  readonly distributionboardLogic_URI: string;
  readonly protectivedeviceLogic_URI: string;
  readonly type: 'dev' | 'stg' | 'prod';
  readonly region: 'NA' | 'EU';

  readonly clientIdQ: string;
  readonly consumerKey: string;
  readonly productId: string;
  readonly redirectUrl: string;
  readonly tpaasUrl: string;

  readonly aptrinsicKey: string;
};
