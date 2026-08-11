/**
 * Lightweight payload emitted by the merge dialog describing the resolved merge target.
 * The dialog only resolves the target description and item type — it does not touch OPFS,
 * build claimed elements, or track the source parents (the effect derives those from the store).
 */
export interface IMergeTakeoffItemsPayload {
  description: string;
  itemType: string;
}
