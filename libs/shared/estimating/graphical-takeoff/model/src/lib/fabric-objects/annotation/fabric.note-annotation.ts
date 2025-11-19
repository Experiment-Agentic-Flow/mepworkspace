import { NoteAnnotation, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';

export type FabricNoteAnnotation = Omit<UngroupedAnnotation<NoteAnnotation>, 'fontSize'> & fabric.StickyNote;
