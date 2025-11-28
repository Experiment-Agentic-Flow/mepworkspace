import { TestBed } from '@angular/core/testing';
import { AnnotationGroup, AnnotationWith, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { MockService } from 'ng-mocks';
import { AnnotationSerializer } from './annotation.serializer';
import { AnnotationObjectInfo } from './canvas/annotation.object.info';

describe('AnnotationSerializer', () => {
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationSerializer: AnnotationSerializer;

  beforeEach(() => {
    annotationObjectInfo = MockService(AnnotationObjectInfo);

    annotationSerializer = TestBed.configureTestingModule({
      providers: [
        {
          provide: AnnotationObjectInfo,
          useValue: annotationObjectInfo,
        },
      ],
    }).inject(AnnotationSerializer);
  });

  describe('group()', () => {
    it('should return undefined annotation if annotations cannot be parsed', () => {
      const result = annotationSerializer.group(undefined);
      expect(result).toEqual({ annotations: undefined });
    });

    it('should set the sourceName on the annotation group', () => {
      const result = annotationSerializer.group([{ sourceName: 'test Source' }] as UngroupedAnnotation[]);

      expect(result.sourceName).toEqual('test Source');
    });

    it('should return null for annotations which are null', () => {
      const result = annotationSerializer.group([null] as UngroupedAnnotation[]);

      expect(result.annotations[0]).toBeNull();
    });

    describe('user', () => {
      it('should be set group.user from annotation when you call group and group.user is undefined', () => {
        const result = annotationSerializer.group([
          {
            id: '1',
            userName: 'username1',
          },
          {
            id: '2',
            userName: 'username2',
          },
        ] as UngroupedAnnotation[]);

        expect(result.user.name).toEqual('username1');
      });
    });

    it('should reduce angles to be within -360-360 degrees', () => {
      const result = annotationSerializer.group([
        {
          id: '1',
          angle: 450,
        },
        {
          id: '2',
          angle: -90,
        },
      ] as UngroupedAnnotation[]);

      expect(result.annotations[0].angle).toBe(90);
      expect(result.annotations[1].angle).toBe(-90);
    });

    it('should retain null property baseStrokeDashArray - scenario of HON-30358 - but trim other falsy properties', () => {
      const result = annotationSerializer.group([
        {
          id: '1',
          baseStrokeDashArray: null,
          label: null,
        },
      ] as UngroupedAnnotation[]);

      expect('baseStrokeDashArray' in result.annotations[0]).toBe(true);
      expect((result.annotations[0] as AnnotationWith<'baseStrokeDashArray'>).baseStrokeDashArray).toBeNull();
      expect('label' in result.annotations[0]).toBe(false);
    });
  });

  describe('ungroup()', () => {
    it('should set group properties to each annotation', () => {
      const result = annotationSerializer.ungroup({
        annotations: [{ id: '1' }, { id: '2' }],
        detailScaleMultiplier: 3,
        workspaceId: 'test-workspace-id',
        user: { id: 'user1-id', name: 'Zaphod' },
        multiPageId: 'test-multipage-id',
        subJobId: 'test-subjob-id',
        totalIsoLength: 100,
        description: 'test-description',
        customDescription: 'test-custom-description',
        sourceName: 'test-source-name',
      } as AnnotationGroup);

      expect(result[0]).toEqual({
        id: '1',
        userName: 'Zaphod',
        userId: 'user1-id',
        detailScaleMultiplier: 3,
        workspaceId: 'test-workspace-id',
        multiPageId: 'test-multipage-id',
        subJobId: 'test-subjob-id',
        totalIsoLength: 100,
        description: 'test-description',
        customDescription: 'test-custom-description',
        sourceName: 'test-source-name',
      } as UngroupedAnnotation);

      expect(result[1]).toEqual({
        id: '2',
        userName: 'Zaphod',
        userId: 'user1-id',
        detailScaleMultiplier: 3,
        workspaceId: 'test-workspace-id',
        multiPageId: 'test-multipage-id',
        subJobId: 'test-subjob-id',
        totalIsoLength: 100,
        description: 'test-description',
        customDescription: 'test-custom-description',
        sourceName: 'test-source-name',
      } as UngroupedAnnotation);
    });

    it('should set userName', () => {
      const result = annotationSerializer.ungroup({
        user: {
          id: 'test-user-id',
          name: 'Zaphod Beeblebrox',
        },
        annotations: [{}],
      } as AnnotationGroup);

      expect(result[0].userName).toBe('Zaphod Beeblebrox');
    });

    it('should set description', () => {
      const result = annotationSerializer.ungroup({
        description: 'test-description',
        annotations: [{}],
      } as AnnotationGroup);

      expect(result[0].description).toBe('test-description');
    });
  });
});
