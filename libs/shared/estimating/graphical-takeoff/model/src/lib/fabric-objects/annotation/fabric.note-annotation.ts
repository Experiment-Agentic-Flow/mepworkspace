import {
  AnnotationGroupType,
  AnnotationType,
  NoteAnnotation,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';

export type FabricNoteAnnotation = UngroupedAnnotation<NoteAnnotation> & fabric.StickyNote;

declare global {
  namespace fabric {
    class StickyNote extends fabric.Textbox {
      // @ts-ignore Property 'type' in type 'StickyNote' is not assignable to the same property in base type 'Textbox'.
      readonly type: AnnotationType.note;
      readonly groupType: AnnotationGroupType.note;
      constructor(options?: ITextboxOptions);
      initialize(this: StickyNote, options?: ITextboxOptions): StickyNote;
      calcTextWidth(this: StickyNote): number;
      resizeToTextWidth(this: StickyNote): void;      
    }
  }
}
