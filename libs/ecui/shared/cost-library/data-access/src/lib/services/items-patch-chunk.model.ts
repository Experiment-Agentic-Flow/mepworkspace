import { JsonPatch } from '@hcworkspace/ecui/utils-common';

export interface ItemsPatchChunk {
  chunkIndex: number;
  chunkSize: number;
  patches: { [itemId: string]: JsonPatch; };
  errorMessage: string;
}
