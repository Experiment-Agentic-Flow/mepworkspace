import { MessageType } from './MessageType';
export interface IMessage {
    type: MessageType;
    key: string;
}
export declare class Message implements IMessage {
    type: MessageType;
    key: string;
    constructor(type: MessageType, key: string);
}
