
import { MessageType } from './MessageType';

export interface IMessage {
    type: MessageType;
    key: string;
}

export class Message implements IMessage {
    constructor(public type: MessageType, public key: string) {
        this.type = type;
        this.key = key;
    }
}