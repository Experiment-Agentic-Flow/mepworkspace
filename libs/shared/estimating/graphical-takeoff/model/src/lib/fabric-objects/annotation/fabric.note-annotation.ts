import {
  AnnotationGroupType,
  AnnotationType,
  NoteAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';

export type FabricNoteAnnotation = UngroupedAnnotation<NoteAnnotation> & fabric.StickyNote;
