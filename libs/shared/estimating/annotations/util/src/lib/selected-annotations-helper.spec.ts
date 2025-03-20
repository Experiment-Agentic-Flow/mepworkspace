import { TestBed } from '@angular/core/testing';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  AnnotationType,
} from '@hcworkspace/shared/estimating/annotations/model';
import { SelectedAnnotationsHelper } from './selected-annotations-helper';

describe('SelectedAnnotationsHelper', () => {
  let service: SelectedAnnotationsHelper;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SelectedAnnotationsHelper);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getSelectedAnnotations()', () => {
    describe('Not Highlighter Annotations', () => {
      it('should return selected annotations', () => {
        const selectedAnnotationGroup: AnnotationGroup = {
          id: '1',
          annotations: [
            {
              id: '1',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lengthTakeoff,
            } as Annotation,
          ],
        } as AnnotationGroup;
        const selectedAnnotationIds = ['1'];
        const result = service.getSelectedAnnotations(selectedAnnotationGroup, selectedAnnotationIds);
        expect(result.selectedAnnotations).toEqual(selectedAnnotationGroup.annotations);
        expect(result.selectedAnnotationIds).toEqual(selectedAnnotationIds);
      });

      it('should return empty collection for null', () => {
        const result = service.getSelectedAnnotations(null, null);
        expect(result.selectedAnnotations).toEqual([]);
        expect(result.selectedAnnotationIds).toEqual([]);
      });
    });

    describe('Highlighter Annotations', () => {
      it('should return next line when select first circle', () => {
        const selectedAnnotationGroup: AnnotationGroup = {
          id: '1',
          annotations: [
            {
              id: '1',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lineHighlighter,
              connectionIds: [{ lineId: '2', attach: 'start' }],
            } as Annotation,
            {
              id: '2',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lineHighlighter,
            } as Annotation,
          ],
        } as AnnotationGroup;
        const selectedAnnotationIds = ['1'];
        const result = service.getSelectedAnnotations(selectedAnnotationGroup, selectedAnnotationIds);
        expect(result.selectedAnnotations).toEqual([selectedAnnotationGroup.annotations[1]]);
        expect(result.selectedAnnotationIds).toEqual(['2']);
      });

      it('should return previous line when select last circle', () => {
        const selectedAnnotationGroup: AnnotationGroup = {
          id: '1',
          annotations: [
            {
              id: '1',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lineHighlighter,
              connectionIds: [{ lineId: '2', attach: 'start' }],
            } as Annotation,
            {
              id: '2',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lineHighlighter,
            } as Annotation,
            {
              id: '3',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lineHighlighter,
              connectionIds: [{ lineId: '2', attach: 'end' }],
            } as Annotation,
          ],
        } as AnnotationGroup;
        const selectedAnnotationIds = ['3'];
        const result = service.getSelectedAnnotations(selectedAnnotationGroup, selectedAnnotationIds);
        expect(result.selectedAnnotations).toEqual([selectedAnnotationGroup.annotations[1]]);
        expect(result.selectedAnnotationIds).toEqual(['2']);
      });

      it('should return lines between selected circles', () => {
        const selectedAnnotationGroup: AnnotationGroup = {
          id: '1',
          annotations: [
            {
              id: '1',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lineHighlighter,
              connectionIds: [{ lineId: '2', attach: 'start' }],
            } as Annotation,
            {
              id: '2',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lineHighlighter,
            } as Annotation,
            {
              id: '3',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lineHighlighter,
              connectionIds: [
                { lineId: '4', attach: 'start' },
                { lineId: '2', attach: 'end' },
              ],
            } as Annotation,
            {
              id: '4',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lineHighlighter,
            } as Annotation,
            {
              id: '5',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lineHighlighter,
              connectionIds: [
                { lineId: '4', attach: 'start' },
                { lineId: '4', attach: 'end' },
              ],
            } as Annotation,
            {
              id: '6',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lineHighlighter,
            } as Annotation,
            {
              id: '7',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lineHighlighter,
              connectionIds: [{ lineId: '6', attach: 'end' }],
            } as Annotation,
          ],
        } as AnnotationGroup;
        const selectedAnnotationIds = ['1', '3', '5'];
        const result = service.getSelectedAnnotations(selectedAnnotationGroup, selectedAnnotationIds);
        expect(result.selectedAnnotations).toEqual([
          selectedAnnotationGroup.annotations[1],
          selectedAnnotationGroup.annotations[3],
        ]);
        expect(result.selectedAnnotationIds).toEqual(['2', '4']);
      });

      it('should filter annotations when connections are missing in circles', () => {
        const selectedAnnotationGroup: AnnotationGroup = {
          id: '1',
          annotations: [
            {
              id: '1',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lineHighlighter,
            } as Annotation,
            {
              id: '2',
              type: AnnotationType.line,
              groupType: AnnotationGroupType.lineHighlighter,
            } as Annotation,
            {
              id: '3',
              type: AnnotationType.circle,
              groupType: AnnotationGroupType.lineHighlighter,
            } as Annotation,
          ],
        } as AnnotationGroup;
        const selectedAnnotationIds = ['1', '3'];
        const result = service.getSelectedAnnotations(selectedAnnotationGroup, selectedAnnotationIds);
        expect(result.selectedAnnotations).toEqual([
          selectedAnnotationGroup.annotations[0],
          selectedAnnotationGroup.annotations[2],
        ]);
        expect(result.selectedAnnotationIds).toEqual(['1', '3']);
      });
    });
  });
});
