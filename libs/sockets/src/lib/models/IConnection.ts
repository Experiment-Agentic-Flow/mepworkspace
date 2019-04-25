
import { IMessage } from './Message';

export interface IConnection {
    sendMessage(message: IMessage): void;
    close(code?: number, reason?: string): void;
}