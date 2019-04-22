
import { IConnection } from './IConnection';

export interface IConnectionListener {
    onMessage(connection: IConnection, message: string): void;
    onOpen?(connection: IConnection, event: Event): void;
    onClose?(connection: IConnection, event: CloseEvent): void;
    onError?(connection: IConnection, event: Event): void;
}