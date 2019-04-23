import { IConnectionListener } from './IConnectionListener';
import { IConnection } from './IConnection';
export declare class Connect {
    toServer(url: string, accessToken: string, listener: IConnectionListener, messageKeyPrefix?: string, protocols?: string | string[]): IConnection;
}
