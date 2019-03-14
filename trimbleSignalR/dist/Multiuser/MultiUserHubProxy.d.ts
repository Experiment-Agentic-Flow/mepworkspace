import { HubUser } from "./HubUser";
import { HubProxy, HubConnectionOptions } from "../HubProxy";
export declare abstract class MultiUserHubClient<TUser extends HubUser> {
    onUserJoined(callback: (user: TUser) => void): void;
    onUserLeft(callback: (connectionId: string) => void): void;
    onRollCall(callback: () => void): void;
}
export declare abstract class MultiUserHubServer<TConfiguration, TUser extends HubUser> {
    join(config: TConfiguration): Promise<TUser>;
    leave(): void;
    callRoll(): void;
    answerRollCall(): void;
}
export declare abstract class MultiUserHubProxy<TUser extends HubUser, TConfiguration, TClient extends MultiUserHubClient<TUser>, TServer extends MultiUserHubServer<TConfiguration, TUser>> extends HubProxy<TClient, TServer> {
    constructor(client: TClient, server: TServer, options: HubConnectionOptions);
}
