import * as flatbuffers from 'flatbuffers';
import { BoltTop } from "./bolt-top.js";
import { Hole } from "./hole.js";
import { Nut } from "./nut.js";
import { Washer } from "./washer.js";
export declare class Bolt {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): Bolt;
    static getRootAsBolt(bb: flatbuffers.ByteBuffer, obj?: Bolt): Bolt;
    static getSizePrefixedRootAsBolt(bb: flatbuffers.ByteBuffer, obj?: Bolt): Bolt;
    top(obj?: BoltTop): BoltTop | null;
    washers(index: number, obj?: Washer): Washer | null;
    washersLength(): number;
    nuts(index: number, obj?: Nut): Nut | null;
    nutsLength(): number;
    holes(index: number, obj?: Hole): Hole | null;
    holesLength(): number;
    static startBolt(builder: flatbuffers.Builder): void;
    static addTop(builder: flatbuffers.Builder, topOffset: flatbuffers.Offset): void;
    static addWashers(builder: flatbuffers.Builder, washersOffset: flatbuffers.Offset): void;
    static startWashersVector(builder: flatbuffers.Builder, numElems: number): void;
    static addNuts(builder: flatbuffers.Builder, nutsOffset: flatbuffers.Offset): void;
    static startNutsVector(builder: flatbuffers.Builder, numElems: number): void;
    static addHoles(builder: flatbuffers.Builder, holesOffset: flatbuffers.Offset): void;
    static startHolesVector(builder: flatbuffers.Builder, numElems: number): void;
    static endBolt(builder: flatbuffers.Builder): flatbuffers.Offset;
    static createBolt(builder: flatbuffers.Builder, topOffset: flatbuffers.Offset, washersOffset: flatbuffers.Offset, nutsOffset: flatbuffers.Offset, holesOffset: flatbuffers.Offset): flatbuffers.Offset;
}
