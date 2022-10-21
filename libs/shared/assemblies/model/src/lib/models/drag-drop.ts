export enum DragAndDropStatus { none, loading, failed, done }

export interface DragAndDropItem {
  status: DragAndDropStatus,
  itemRowIndex: number
}
