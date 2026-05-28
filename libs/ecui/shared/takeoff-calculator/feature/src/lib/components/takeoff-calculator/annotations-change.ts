// Need to find a better home for this
export class AnnotationsChange {
  constructor (
    public takeoffId: string,
    public annotationsBefore: string[],
    public annotationsAfter: string[]) {

  }
}
