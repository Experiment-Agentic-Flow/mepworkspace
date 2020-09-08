import * as interfaces from "./interfaces";

export const Base64ConversionTable = [
    "0", "1", "2", "3", "4", "5", "6", "7", "8", "9",
    "A", "B", "C", "D", "E", "F", "G", "H", "I", "J",
    "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T",
    "U", "V", "W", "X", "Y", "Z", "a", "b", "c", "d",
    "e", "f", "g", "h", "i", "j", "k", "l", "m", "n",
    "o", "p", "q", "r", "s", "t", "u", "v", "w", "x",
    "y", "z", "_", "$"
];

export class UUID implements interfaces.UUID {
    data: Uint8Array;
    public type = "UUID";

    constructor({
        data,
        ifcGuid,
        msGuid
    }: {
        data?: Uint8Array;
        ifcGuid?: string;
        msGuid?: string;
    }) {
        if (data) {
            this.data = data;
        } else if (ifcGuid) {
            this.setIfcGuid(ifcGuid);
        } else if (msGuid) {
            this.setMsGuid(msGuid);
        } else {
            this.data = new Uint8Array(16);
        }
    }

    fromJSON({ type, data }: { type: string; data: string }) {
        if (type === "UUID") {
            this.data = new Uint8Array(JSON.parse("[" + data + "]"));
        } else {
            throw TypeError("Incorrect type, type needs to be UUID");
        }
    }

    equals(uuid2: interfaces.UUID) {
        for (let i = 0; i < 16; i++) {
            if (this.data[i] !== uuid2.data[i]) {
                return false;
            }
        }

        return true;
    }

    toString() {
        return this.msGuid;
    }

    get msGuid() {
        const offset = this.data.byteOffset;
        const view = new DataView(this.data.buffer, offset, 16);
        const b1 = view
            .getUint32(0, true)
            .toString(16)
            .padStart(8, "0");
        const b2 = view
            .getUint16(4, true)
            .toString(16)
            .padStart(4, "0");
        const b3 = view
            .getUint16(6, true)
            .toString(16)
            .padStart(4, "0");
        const b4 = view
            .getUint8(8)
            .toString(16)
            .padStart(2, "0");
        const b5 = view
            .getUint8(9)
            .toString(16)
            .padStart(2, "0");
        const b6 = view
            .getUint8(10)
            .toString(16)
            .padStart(2, "0");
        const b44 = view
            .getUint8(11)
            .toString(16)
            .padStart(2, "0");
        const b45 = view
            .getUint8(12)
            .toString(16)
            .padStart(2, "0");
        const b46 = view
            .getUint8(13)
            .toString(16)
            .padStart(2, "0");
        const b47 = view
            .getUint8(14)
            .toString(16)
            .padStart(2, "0");
        const b48 = view
            .getUint8(15)
            .toString(16)
            .padStart(2, "0");
        return `${b1}-${b2}-${b3}-${b4}${b5}-${b6}${b44}${b45}${b46}${b47}${b48}`;
    }

    setMsGuid(guid: string) {
        this.data = this.data || new Uint8Array(16);
        const offset = this.data.byteOffset;
        const view = new DataView(this.data.buffer, offset, 16);
        const getValue = (offset: number, size: number) => parseInt(guid.slice(offset, offset + size), 16);
        view.setUint32(0, getValue(0, 8), true);
        view.setUint16(4, getValue(9, 4), true);
        view.setUint16(6, getValue(14, 4), true);
        view.setUint8(8, getValue(19, 2));
        view.setUint8(9, getValue(21, 2));
        view.setUint8(10, getValue(24, 2));
        view.setUint8(11, getValue(26, 2));
        view.setUint8(12, getValue(28, 2));
        view.setUint8(13, getValue(30, 2));
        view.setUint8(14, getValue(32, 2));
        view.setUint8(15, getValue(34, 2));
    }

    get ifcGuid() {
        const guid16 = new Uint8Array(24);
        const data = this.data;
        /* no convert 24bit so  append 0's and use ToUInt32 */
        guid16[0] = data[15];
        guid16[1] = data[14];
        guid16[2] = data[13];
        guid16[3] = 0;
        guid16[4] = data[12];
        guid16[5] = data[11];
        guid16[6] = data[10];
        guid16[7] = 0;
        guid16[8] = data[9];
        guid16[9] = data[8];
        guid16[10] = data[6];
        guid16[11] = 0;
        guid16[12] = data[7];
        guid16[13] = data[4];
        guid16[14] = data[5];
        guid16[15] = 0;
        guid16[16] = data[0];
        guid16[17] = data[1];
        guid16[18] = data[2];
        guid16[19] = 0;
        guid16[20] = data[3];
        guid16[21] = 0;
        guid16[22] = 0;
        guid16[23] = 0;

        const b32 = new Uint32Array(guid16.buffer);

        return (
            this.toBase64(b32[5], 8) +
            this.toBase64(b32[4], 24) +
            this.toBase64(b32[3], 24) +
            this.toBase64(b32[2], 24) +
            this.toBase64(b32[1], 24) +
            this.toBase64(b32[0], 24)
        );
    }

    setIfcGuid(ifcGuid: string) {
        this.data = new Uint8Array(16);
        const b5 = this.fromBase64(ifcGuid[0], 6) + this.fromBase64(ifcGuid[1], 0);
        const b4 =
            this.fromBase64(ifcGuid[2], 18) +
            this.fromBase64(ifcGuid[3], 12) +
            this.fromBase64(ifcGuid[4], 6) +
            this.fromBase64(ifcGuid[5], 0);
        const b3 =
            this.fromBase64(ifcGuid[6], 18) +
            this.fromBase64(ifcGuid[7], 12) +
            this.fromBase64(ifcGuid[8], 6) +
            this.fromBase64(ifcGuid[9], 0);
        const b2 =
            this.fromBase64(ifcGuid[10], 18) +
            this.fromBase64(ifcGuid[11], 12) +
            this.fromBase64(ifcGuid[12], 6) +
            this.fromBase64(ifcGuid[13], 0);
        const b1 =
            this.fromBase64(ifcGuid[14], 18) +
            this.fromBase64(ifcGuid[15], 12) +
            this.fromBase64(ifcGuid[16], 6) +
            this.fromBase64(ifcGuid[17], 0);
        const b0 =
            this.fromBase64(ifcGuid[18], 18) +
            this.fromBase64(ifcGuid[19], 12) +
            this.fromBase64(ifcGuid[20], 6) +
            this.fromBase64(ifcGuid[21], 0);

        const guid0103 = this.getBytes(b0);
        const guid0406 = this.getBytes(b1);
        const guid0709 = this.getBytes(b2);
        const guid1012 = this.getBytes(b3);
        const guid1315 = this.getBytes(b4);
        const guid1616 = this.getBytes(b5);

        this.data[15] = guid0103[0]; // char: 33
        this.data[14] = guid0103[1]; // char: 37
        this.data[13] = guid0103[2]; // char: 39
        this.data[12] = guid0406[0]; // char: 37
        this.data[11] = guid0406[1]; // char: 35
        this.data[10] = guid0406[2]; // char: 32
        this.data[9] = guid0709[0]; // short: 32
        this.data[8] = guid0709[1]; // short: 31
        this.data[6] = guid0709[2];
        this.data[7] = guid1012[0]; // int: 0021
        this.data[4] = guid1012[1];
        this.data[5] = guid1012[2]; // int: 0000
        this.data[0] = guid1315[0];
        this.data[1] = guid1315[1];
        this.data[2] = guid1315[2];
        this.data[3] = guid1616[0]; // long: 490F2F93
    }

    setFromBufferData(buffer: ArrayBuffer | SharedArrayBuffer, offset: number) {
        this.data = new Uint8Array(buffer, offset, 16);
    }

    private toBase64(base10Bit24: number, bitsLeft: number) {
        let reV = "";
        if (bitsLeft > 0) {
            let a64 = base10Bit24 & 0x3f;
            reV += Base64ConversionTable[a64];
            reV = this.toBase64(base10Bit24 >> 6, bitsLeft - 6) + reV;
        }

        return reV;
    }

    private fromBase64(a: string, padBits: number) {
        // base64 encoding table for IFC base64 encoding, differs from the .NET base64!

        let value = 0;
        while (value < 64) {
            if (Base64ConversionTable[value] == a) {
                break;
            }

            value++;
        }

        return value << padBits; // val == 64 error..
    }

    private getBytes(long: number) {
        const buf = new ArrayBuffer(8);
        const representation = new Int32Array(buf);
        representation[0] = long;

        return new Uint8Array(buf);
    }
}

export const uuidBufferAsString = ({ data }: UUID) => {
    return `${data[0]}${data[1]}${data[2]}${data[3]}${data[4]}${data[5]}${data[6]}${data[7]}${
        data[8]
    }${data[9]}${data[10]}${data[11]}${data[12]}${data[13]}${data[14]}${data[15]}`;
};
