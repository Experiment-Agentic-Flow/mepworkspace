import { QuickcountResultItem } from "./result-item.model";

export interface QuickcountProcessResult {
  id: string;
  status: string;
  items: QuickcountResultItem[];
  imageHeight: number;
}
