import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  AnnotationGroup,
  AnnotationGroupType,
  DescriptionByTakeoffIds,
  TakeOffIdsByDrawingId,
  UnlinkTakeoffId,
} from '@hcworkspace/shared/estimating/annotations/model';
import { ANNOTATIONS_BASE_URI } from '@hcworkspace/shared/estimating/annotations/tokens';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { AnnotationsConfig } from '../config/annotations.config';
import { AnnotationsService } from './annotations.service';

describe('AnnotationsService', () => {
  const config: AnnotationsConfig = <any>{};
  const logsFacadeStub = {};

  const annotationsBaseUri = 'http://annotations.service/annotationservice';

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AnnotationsService,
        { provide: ANNOTATIONS_BASE_URI, useValue: annotationsBaseUri },
        { provide: AnnotationsConfig, useFactory: () => config },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
      ],
    })
  );

  it('should be created', () => {
    const service: AnnotationsService = TestBed.inject(AnnotationsService);
    expect(service).toBeTruthy();
  });

  describe('saveAnnotationGroup', () => {
    it('should save an annotationGroup', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);

      subject.saveAnnotationGroup(null).subscribe();

      const request = httpTestingController.expectOne(`${annotationsBaseUri}/annotations`);
      expect(request.request.method).toEqual('POST');
    });

    it('should call the save annotation service endpoint', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);

      const results = [];
      subject.saveAnnotationGroup(<AnnotationGroup>{}).subscribe((result) => results.push(result));
      const testRequest = httpTestingController.expectOne(`${annotationsBaseUri}/annotations`);
      testRequest.flush({});

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${annotationsBaseUri}/annotations`);
    });
  });

  describe('loadAnnotationsForDrawing', () => {
    it('should return the annotations for a drawing when successfully fetched from API endpoint', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);

      subject.loadAnnotationsForDrawing(null).subscribe();

      const req = httpTestingController.expectOne(`${annotationsBaseUri}/annotations/drawing/null`);
      expect(req.request.method).toEqual('GET');
    });

    it('should return consistent drawing id for annotations even if the response has different drawing ids', (done) => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);

      subject.loadAnnotationsForDrawing('drawingId1').subscribe((groups) => {
        expect(groups[0].annotations[0].drawingId).toEqual('drawingId1');
        expect(groups[0].annotations[1].drawingId).toEqual('drawingId1');
        expect(groups[1].annotations[0].drawingId).toEqual('drawingId1');
        done();
      });
      const testRequest = httpTestingController.expectOne(`${annotationsBaseUri}/annotations/drawing/drawingId1`);
      testRequest.flush([
        {
          id: 'groupId1',
          drawingId: 'drawingId1',
          annotations: [
            {
              id: 'annotationId1',
              drawingId: 'drawingId2',
            },
            {
              id: 'annotationId2',
              drawingId: 'drawingId1',
            },
          ],
        },
        {
          id: 'groupId2',
          drawingId: 'drawingId1',
          annotations: [
            {
              id: 'annotationId3',
              drawingId: 'drawingId2',
            },
          ],
        },
      ]);

      expect(testRequest.request.method).toEqual('GET');
    });
  });

  describe('deleteAnnotationGroupByEstimateLineItemId', () => {
    it('should call the annotations service with the id to delete', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);

      subject.deleteAnnotationGroupByEstimateLineItemId('123456').subscribe();

      const req = httpTestingController.expectOne(`${annotationsBaseUri}/annotations/line-item/123456`);
      expect(req.request.method).toEqual('DELETE');
    });
  });

  describe('deleteAnnotationGroupById', () => {
    it('should call the annotations service with the id to delete', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);

      subject.deleteAnnotationGroupById('123456').subscribe();

      const req = httpTestingController.expectOne(`${annotationsBaseUri}/annotations/123456`);
      expect(req.request.method).toEqual('DELETE');
    });
  });

  it('should update the annotations for the drawing when the scale is changed', () => {
    const mockDrawingId = 'mock-drawing-id';
    const mockScaleMultiplier = 10;

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: AnnotationsService = TestBed.inject(AnnotationsService);

    subject.updateAnnotationsOnScaleChange(mockDrawingId, mockScaleMultiplier).subscribe();

    const request = httpTestingController.expectOne(`${annotationsBaseUri}/annotations/change-scale/${mockDrawingId}`);
    expect(request.request.method).toEqual('POST');
    expect(request.request.body).toEqual(mockScaleMultiplier);
  });

  describe('updateAnnotationStyles', () => {
    it('should update the annotations styles', () => {
      const mockJobId = 'job-id';
      const stylesMap = { 'old-style-id': 'new-style-id' };

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);

      subject.updateAnnotationStyles(mockJobId, stylesMap).subscribe();

      const request = httpTestingController.expectOne(`${annotationsBaseUri}/annotations/updateAnnotationsStyles`);
      expect(request.request.method).toEqual('POST');
      expect(request.request.body).toEqual({ jobId: mockJobId, stylesMap: stylesMap });
    });
  });

  describe('saveNonTakeoffAnnotationGroup', () => {
    it('should call the annotations service with the non-takeoff annotation group to add or modify', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);
      const expected = <any>{ id: 'test' };

      subject.saveNonTakeoffAnnotationGroup(expected).subscribe();

      const req = httpTestingController.expectOne(`${annotationsBaseUri}/annotations/nontakeoffannotations`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual(expected);
    });
  });

  describe('updateLinkedViewAnnotation', () => {
    it(`should call the annotations service with the linked view to update
      and the transform matrix with its viewpoint and return both the linked view annotation group and its partner group`, () => {
      const annotationGroup = {
        id: '12345',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        estimateLineItemId: null,
        annotations: [{ id: 'test' }],
      } as AnnotationGroup;

      const viewport = {
        a: 1.5,
        b: 0,
        c: 0,
        d: 1.5,
        tx: 259.43,
        ty: -1456.78,
      };

      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);
      const expected = <any>{ annotationGroup: annotationGroup, viewport: viewport };

      subject.updateLinkedViewAnnotation(annotationGroup, viewport).subscribe();

      const req = httpTestingController.expectOne(`${annotationsBaseUri}/annotations/linkedviews/update`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual(expected);
    });
  });

  describe('saveAnnotationGroups', () => {
    it('should call the annotations service with the annotationGroups to add or modify', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);
      const expected = <any>[{ id: 'test' }, { id: 'test1' }];

      subject.saveAnnotationGroups(expected).subscribe();

      const req = httpTestingController.expectOne(`${annotationsBaseUri}/annotations/annotationgroups`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual(expected);
    });
  });

  describe('setAnnotationsVisibilityByTakeoffId', () => {
    it('should call the annotations service with takeoff ids for drawing ids and visibility', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);
      const takeOffIdsByDrawingId: TakeOffIdsByDrawingId[] = [
        {
          drawingId: 'drawingId',
          takeoffIds: ['takeoffId1', 'takeoffId2'],
        },
      ];

      const expected = {
        takeOffIdsByDrawingIds: takeOffIdsByDrawingId,
        isVisible: false,
      };

      subject.setAnnotationsVisibilityByTakeoffId(takeOffIdsByDrawingId, false).subscribe();

      const req = httpTestingController.expectOne(`${annotationsBaseUri}/annotations/visibility-by-takeoffids`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual(expected);
    });
  });

  describe('setAnnotationsVisibilityByGroupIds', () => {
    it('should call the annotations service with group ids and visibility', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);
      const groupIds: string[] = ['groupId1', 'groupId2'];

      const expected = {
        groupIds: groupIds,
        isVisible: false,
      };

      subject.setAnnotationsVisibilityByGroupIds(groupIds, false).subscribe();

      const req = httpTestingController.expectOne(`${annotationsBaseUri}/annotations/visibility-by-groupids`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual(expected);
    });
  });

  describe('cloneAndUnlinkAnnotations', () => {
    it("should call the annotations service with the new and old drawing ID's", () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);
      const originalDrawingId = 'originalId';
      const revisedDrawingId = 'revisedId';
      const expected = { newDrawingId: originalDrawingId, oldDrawingId: revisedDrawingId };

      subject.cloneAndUnlinkAnnotations(originalDrawingId, revisedDrawingId).subscribe();

      const req = httpTestingController.expectOne(`${annotationsBaseUri}/annotations/cloned-unlinked-annotations`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual(expected);
    });
  });

  describe('unlinkTakeoffs', () => {
    it('should call the annotations service with takeoffId and groupId', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);

      const unlinkTakeoffIds: UnlinkTakeoffId[] = [{ takeoffId: 'takeoffId', groupId: 'groupId' }];

      const expected = { unlinkTakeoffs: [...unlinkTakeoffIds] };

      subject.unlinkTakeoffs(unlinkTakeoffIds).subscribe();

      const req = httpTestingController.expectOne(`${annotationsBaseUri}/annotations/unlink-takeoffs`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual(expected);
    });
  });

  describe('updateDescriptionByTakeoffIds', () => {
    it('should call the annotations service to update annotations descriptions', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);

      const descriptionsByTakeoffIds: DescriptionByTakeoffIds[] = [
        {
          takeoffIds: ['takeoffId_1', 'takeoffId_2'],
          description: 'description-1',
        },
        {
          takeoffIds: ['takeoffId_3', 'takeoffId_4'],
          description: 'description-2',
        },
      ];

      subject.updateDescriptionByTakeoffIds(descriptionsByTakeoffIds).subscribe();

      const req = httpTestingController.expectOne(`${annotationsBaseUri}/annotations/updatedescriptionsbytakeoffids`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual({
        descriptionByTakeoffIdsList: descriptionsByTakeoffIds,
      });
    });
  });

  describe('getWorkspacesByEstimateId', () => {
    it('should call the annotations service to get annotations by estimate id and specific workspaces: polygon, rectangle', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);

      const estimateId = 'estimateId';

      subject.getWorkspacesByEstimateId(estimateId).subscribe();

      const req = httpTestingController.expectOne(
        `${annotationsBaseUri}/annotations/group-type/${estimateId}?GroupTypes=${AnnotationGroupType.polygonWorkspace}&GroupTypes=${AnnotationGroupType.rectangularWorkspace}`
      );
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('getAnnotationsByEstimateIdAndGroupTypes', () => {
    it('should call the annotations service to get annotations by estimate id and group types', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);

      const estimateId = 'estimateId';
      const groupTypes = [AnnotationGroupType.circle, AnnotationGroupType.lengthTakeoff];

      subject.getAnnotationsByEstimateIdAndGroupTypes(estimateId, groupTypes).subscribe();

      const req = httpTestingController.expectOne(
        `${annotationsBaseUri}/annotations/group-type/${estimateId}?GroupTypes=${AnnotationGroupType.circle}&GroupTypes=${AnnotationGroupType.lengthTakeoff}`
      );
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('deleteAnnotationGroupsByItemIds', () => {
    it('should call the annotations service with the id to delete', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);

      subject.deleteAnnotationGroupsByItemIds(['123456']).subscribe();

      const req = httpTestingController.expectOne(`${annotationsBaseUri}/annotations/line-items`);
      expect(req.request.method).toEqual('DELETE');
      expect(req.request.body).toEqual(['123456']);
    });
  });

  describe('getDrawingIdsByTakeoffIds', () => {
    it('should call the annotations service with takeoff ids to get drawing ids', async () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);

      const takeoffIds = ['takeoffId1', 'takeoffId2'];
      const expectedResponse = ['drawingId1', 'drawingId2'];

      const resultPromise = subject.getDrawingIdsByTakeoffIds(takeoffIds);

      const req = httpTestingController.expectOne(`${annotationsBaseUri}/annotations/drawingidsbytakeoffids`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual(takeoffIds);

      req.flush(expectedResponse);

      const result = await resultPromise;
      expect(result).toEqual(expectedResponse);
    });

    it('should handle error response', (done) => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: AnnotationsService = TestBed.inject(AnnotationsService);

      const takeoffIds = ['takeoffId1', 'takeoffId2'];

      subject.getDrawingIdsByTakeoffIds(takeoffIds).catch((error) => {
        expect(error.status).toEqual(500);
        expect(error.statusText).toEqual('Server Error');
        done();
      });

      const req = httpTestingController.expectOne(`${annotationsBaseUri}/annotations/drawingidsbytakeoffids`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual(takeoffIds);

      req.flush('Error', { status: 500, statusText: 'Server Error' });
    });
  });
});
