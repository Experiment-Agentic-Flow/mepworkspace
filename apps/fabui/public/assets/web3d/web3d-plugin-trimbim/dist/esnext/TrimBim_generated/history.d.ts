import * as flatbuffers from 'flatbuffers';
import { OwnerHistoryChangeAction } from "./owner-history-change-action.js";
import { OwnerHistoryState } from "./owner-history-state.js";
export declare class History {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): History;
    state(): OwnerHistoryState;
    mutate_state(value: OwnerHistoryState): boolean;
    changeAction(): OwnerHistoryChangeAction;
    mutate_changeAction(value: OwnerHistoryChangeAction): boolean;
    creationDate(): bigint;
    mutate_creationDate(value: bigint): boolean;
    lastModificationDate(): bigint;
    mutate_lastModificationDate(value: bigint): boolean;
    static sizeOf(): number;
    static createHistory(builder: flatbuffers.Builder, state: OwnerHistoryState, changeAction: OwnerHistoryChangeAction, creationDate: bigint, lastModificationDate: bigint): flatbuffers.Offset;
}
