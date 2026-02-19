import { NoteAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { FabricAnnotationProperties } from '../common/fabric.common-group-props';

export type FabricNoteAnnotation = Omit<FabricAnnotationProperties<NoteAnnotation>, 'fontSize'> & fabric.StickyNote;
