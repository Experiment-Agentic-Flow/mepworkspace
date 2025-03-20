export class View {
  id: string;
  viewport: { a: number; tx: number; ty: number };
  estimateJobId: string;
  companyId?: string;
  creationDate?: Date;
  drawingId: string;
  name?: string;
  userId?: string;
  userName?: string;
  annotationGroupId?: string; // TODO: is this used or is it leftover from the removed linked view implementation?
  left?: number; // TODO: is this used or is it leftover from the removed linked view implementation?
  top?: number; // TODO: is this used or is it leftover from the removed linked view implementation?
}
