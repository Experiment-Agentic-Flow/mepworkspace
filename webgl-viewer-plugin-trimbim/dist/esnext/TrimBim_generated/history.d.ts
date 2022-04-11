import * as flatbuffers from 'flatbuffers';
import { OwnerHistoryChangeAction } from './owner-history-change-action';
import { OwnerHistoryState } from './owner-history-state';
export declare class History {
    bb: flatbuffers.ByteBuffer | null;
    bb_pos: number;
    __init(i: number, bb: flatbuffers.ByteBuffer): History;
    state(): OwnerHistoryState;
    mutate_state(value: OwnerHistoryState): boolean;
    changeAction(): OwnerHistoryChangeAction;
    mutate_changeAction(value: OwnerHistoryChangeAction): boolean;
    creationDate(): flatbuffers.Long;
    mutate_creationDate(value: flatbuffers.Long): boolean;
    lastModificationDate(): flatbuffers.Long;
    mutate_lastModificationDate(value: flatbuffers.Long): boolean;
    static sizeOf(): number;
    static createHistory(builder: flatbuffers.Builder, state: OwnerHistoryState, changeAction: OwnerHistoryChangeAction, creationDate: flatbuffers.Long, lastModificationDate: flatbuffers.Long): flatbuffers.Offset;
}
