import * as interfaces from "./interfaces";
export declare const Base64ConversionTable: string[];
export declare class UUID implements interfaces.UUID {
    data: Uint8Array;
    type: string;
    constructor({ data, ifcGuid, msGuid }: {
        data?: Uint8Array;
        ifcGuid?: string;
        msGuid?: string;
    });
    fromJSON({ type, data }: {
        type: string;
        data: string;
    }): void;
    equals(uuid2: interfaces.UUID): boolean;
    toString(): string;
    get msGuid(): string;
    setMsGuid(guid: string): void;
    get ifcGuid(): string;
    setIfcGuid(ifcGuid: string): void;
    setFromBufferData(buffer: ArrayBuffer | SharedArrayBuffer, offset: number): void;
    private toBase64;
    private fromBase64;
    private getBytes;
}
export declare const uuidBufferAsString: ({ data }: UUID) => string;
