
import { IConnection } from './IConnection';

export interface IConnectionListener {
    socketFacade: any;
    commandBrokerService: any;
    onMessage(connection: IConnection, message: any): void;
    onOpen?(connection: IConnection, event: Event): void;
    onClose?(connection: IConnection, event: CloseEvent): void;
    onError?(connection: IConnection, event: Event): void;
}
