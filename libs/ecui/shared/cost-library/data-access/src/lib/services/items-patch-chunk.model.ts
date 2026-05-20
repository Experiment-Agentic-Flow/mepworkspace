import { JsonPatch, JsonPatchItem } from '@hcworkspace/ecui/utils-common';

export interface ItemsPatchChunk {
  chunkIndex: number;
  chunkSize: number;
  patches: { [itemId: string]: JsonPatchItem[]; };
  errorMessage: string;
}
