// basic record interface to cover all labeq dto items this panel manages
export interface LabEqItem {
  id: string;
  code?: string;
  name: string;
  lastModified: Date;
  isDeleted: boolean;
}
