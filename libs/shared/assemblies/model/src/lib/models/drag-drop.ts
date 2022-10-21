export enum DragAndDropStatus { none, loading, done }

export interface DragAndDropItem {
  status: DragAndDropStatus,
  itemRowIndex: number
}
