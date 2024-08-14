import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ANNOTATIONS_BASE_URI } from '@hcworkspace/shared/estimating/annotations/tokens';
import { NOT_SET_SCALE_ID, Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import {
  DocumentToConvert,
  Drawing,
  DrawingOverlay,
  SORT_DIRECTION,
  TransformMatrix,
} from '@hcworkspace/shared/estimating/drawings/model';
import { DRAWINGS_BASE_URI } from '@hcworkspace/shared/estimating/drawings/tokens';
import { Store } from '@ngrx/store';
import { DrawingsService } from './drawings.service';

describe('DrawingService', () => {
  const annotationsBaseUri = 'http://annotations.service/annotationservice';
  const drawingsBaseUri = 'http://drawings.service/drawingsservice';

  beforeEach(() => {
    const store: Store<any> = <any>{
      select: () => {},
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DrawingsService,
        { provide: ANNOTATIONS_BASE_URI, useValue: annotationsBaseUri },
        { provide: DRAWINGS_BASE_URI, useValue: drawingsBaseUri },
        { provide: Store, useFactory: () => store },
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(DrawingsService);
    expect(subject).toBeTruthy();
  });

  describe('getDrawingsForEstimate', () => {
    it('should make a request to the drawings endpoint with the specified id', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      subject.getDrawingsForEstimate('estimate-id').subscribe((drawings) => {});

      const req = httpTestingController.expectOne(
        `${drawingsBaseUri}/drawing/list/estimate-id?includePreviousVersions=true`
      );
      expect(req.request.method).toEqual('GET');

      req.flush({ data: [] });
    });

    it('should return drawings', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject: DrawingsService = TestBed.inject(DrawingsService);
      subject.getDrawingsForEstimate('estimate-id').subscribe((drawings: Drawing[]) => {
        expect(drawings).toEqual(<any>[{ name: 'drawing' }]);
      });

      const req = httpTestingController.expectOne(
        `${drawingsBaseUri}/drawing/list/estimate-id?includePreviousVersions=true`
      );
      req.flush([{ name: 'drawing' }]);
    });

    describe('updateDrawingName', () => {
      it('should send a patch request to replace drawing name', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.updateDrawingName('drawing-1', 'new name').subscribe((drawings) => {});

        const req = httpTestingController.expectOne(`${drawingsBaseUri}/drawing/drawing-1`);
        expect(req.request.method).toEqual('PATCH');
        expect(req.request.body).toEqual([{ op: 'replace', path: '/name', value: 'new name' }]);

        req.flush([]);
      });
    });

    describe('updateDrawingVersionText', () => {
      it('should send a patch request to replace drawing versionText', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.updateDrawingVersionText('drawing-1', 'new versionText').subscribe((drawings) => {});

        const req = httpTestingController.expectOne(`${drawingsBaseUri}/drawing/drawing-1`);
        expect(req.request.method).toEqual('PATCH');
        expect(req.request.body).toEqual([{ op: 'replace', path: '/versionText', value: 'new versionText' }]);

        req.flush([]);
      });
    });

    describe('createDrawingVersion', () => {
      it('should send a patch request to swap drawing1 with drawing2 and changing the name if drawing 1 ', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.createDrawingVersion('drawing-1', 'drawing-2', { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 }).subscribe();

        const req = httpTestingController.expectOne(`${drawingsBaseUri}/drawing/versions`);
        expect(req.request.method).toEqual('POST');
        expect(req.request.body).toEqual({
          originalDrawingId: 'drawing-1',
          revisedDrawingId: 'drawing-2',
          revisedDrawingTransformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
        });

        req.flush([]);
      });
    });

    describe('updateDrawingOrder', () => {
      it('should send a patch request to replace drawing order', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.updateDrawingOrder('drawing-1', 5).subscribe((drawings) => {});

        const req = httpTestingController.expectOne(`${drawingsBaseUri}/drawing/drawing-1`);
        expect(req.request.method).toEqual('PATCH');
        expect(req.request.body).toEqual([{ op: 'replace', path: '/order', value: 5 }]);

        req.flush([]);
      });
    });

    describe('updateDrawingScale', () => {
      it('should send a patch request to replace drawing scale', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.updateDrawingScale('drawing-1', 5).subscribe((drawings) => {});

        const req = httpTestingController.expectOne(`${drawingsBaseUri}/drawing/drawing-1`);
        expect(req.request.method).toEqual('PATCH');
        expect(req.request.body).toEqual([{ op: 'replace', path: '/scaleId', value: 5 }]);

        req.flush([]);
      });
    });

    describe('updateDrawingFullScale', () => {
      it('should send a patch request to replace drawing full scale', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const scale = <Scale>{
          id: 'scale-id',
          screenLength: 50,
          drawingLength: 30,
          name: 'mock-scale',
        };

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.updateDrawingFullScale('drawing-1', scale).subscribe((drawings) => {});

        const req = httpTestingController.expectOne(`${drawingsBaseUri}/drawing/scale/drawing-1`);
        expect(req.request.method).toEqual('PATCH');
        expect(req.request.body).toEqual([
          { op: 'replace', path: '/scale', value: scale },
          { op: 'replace', path: '/scaleId', value: 'scale-id' },
        ]);

        req.flush([]);
      });
    });

    describe('updateDrawingMatrix', () => {
      it('should send a patch request to replace drawing matrix', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
        const transformMatrix = <TransformMatrix>{ a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.updateDrawingMatrix('drawing-1', transformMatrix).subscribe((drawings) => {});

        const req = httpTestingController.expectOne(`${drawingsBaseUri}/drawing/drawing-1`);
        expect(req.request.method).toEqual('PATCH');
        expect(req.request.body).toEqual([{ op: 'replace', path: '/transformMatrix', value: transformMatrix }]);

        req.flush([]);
      });
    });

    describe('swapDrawingOverlay', () => {
      it('should send a patch request to swap the ids on overlays that have either drawing id', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
        const subject: DrawingsService = TestBed.inject(DrawingsService);

        const overlay = <any>{
          initialDrawingId: '1234',
          revisedDrawingId: '5678',
          estimateId: 'Est_1234',
        };

        subject.swapDrawingOverlay(overlay).subscribe();

        const expectedUrl = drawingsBaseUri + '/overlay/swap';

        const req = httpTestingController.expectOne(expectedUrl);
        expect(req.request.method).toEqual('PATCH');
        expect(req.request.body).toEqual({
          initialDrawingId: '1234',
          revisedDrawingId: '5678',
          estimateId: 'Est_1234',
        });

        req.flush([]);
      });
    });

    describe('updateMultipleDrawingsFullScale', () => {
      it('should send a post request to update scale on multiple drawings', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const scale = <Scale>{
          id: 'scale-id',
          screenLength: 50,
          drawingLength: 30,
          name: 'mock-scale',
        };

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.updateMultipleDrawingsFullScale(['drawing-1', 'drawing-2'], scale).subscribe((drawings) => {});

        const req = httpTestingController.expectOne(`${drawingsBaseUri}/drawing/scale`);
        expect(req.request.method).toEqual('POST');
        expect(req.request.body).toEqual({ scale, drawingIds: ['drawing-1', 'drawing-2'] });

        req.flush([]);
      });
    });

    describe('orchestrateCopyAnnotationsToNewDrawing', () => {
      it('should send a post request to orchestrate the copy annotations and swap drawings process', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const subject: DrawingsService = TestBed.inject(DrawingsService);

        const originalDrawing = <Drawing>{id: 'drawing1'};
        const revisedDrawing = <Drawing>{id: 'drawing2'};
        const matrix = <TransformMatrix>{ a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };

        subject
          .orchestrateCopyAnnotationsToNewDrawing(originalDrawing, revisedDrawing, matrix, 'estimate-id')
          .subscribe((drawings) => {});

        const req = httpTestingController.expectOne(`${drawingsBaseUri}/v2/drawing/versions`);
        expect(req.request.method).toEqual('POST');
        expect(req.request.body).toEqual({
          originalDrawing: originalDrawing,
          revisedDrawing: revisedDrawing,
          transformMatrix: matrix,
          estimateId: 'estimate-id',
          correlationId: jasmine.any(String),
        });

        req.flush([]);
      });
    });

    describe('updateDrawingRotation', () => {
      it('should send a patch request to replace drawing rotation', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.updateDrawingRotation('drawing-1', 5).subscribe((drawings) => {});

        const req = httpTestingController.expectOne(`${drawingsBaseUri}/drawing/drawing-1`);
        expect(req.request.method).toEqual('PATCH');
        expect(req.request.body).toEqual([{ op: 'replace', path: '/rotation', value: 5 }]);

        req.flush([]);
      });
    });

    describe('saveLegend', () => {
      it('should send a patch request to replace drawing rotation', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject
          .saveLegend('drawing-1', {
            active: true,
            position: { angle: 1, left: 2, scaleX: 3, scaleY: 4, top: 5 },
            sortItem: { direction: SORT_DIRECTION.Descending, property: 'quantity' },
          })
          .subscribe(() => {});

        const req = httpTestingController.expectOne(`${drawingsBaseUri}/drawing/drawing-1`);
        expect(req.request.method).toEqual('PATCH');
        expect(req.request.body).toEqual([
          {
            op: 'replace',
            path: '/legend',
            value: {
              active: true,
              position: { angle: 1, left: 2, scaleX: 3, scaleY: 4, top: 5 },
              sortItem: { direction: SORT_DIRECTION.Descending, property: 'quantity' },
            },
          },
        ]);

        req.flush([]);
      });
    });

    describe('deleteDrawing', () => {
      it('should call the delete drawing endpoint using the DELETE request method', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.deleteDrawing('drawing-1').subscribe();

        const req = httpTestingController.expectOne(`${drawingsBaseUri}/drawing/drawing-1`);
        expect(req.request.method).toEqual('DELETE');
        expect(req.request.url).toEqual(`${drawingsBaseUri}/drawing/drawing-1`);
      });
    });

    describe('deleteDrawings', () => {
      it('should call the delete drawings endpoint using the DELETE request method', () => {
        const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

        const mockDrawingIds = ['drawing-1', 'drawing-2'];
        const subject: DrawingsService = TestBed.inject(DrawingsService);
        subject.deleteDrawings(mockDrawingIds).subscribe();

        const req = httpTestingController.expectOne(`${drawingsBaseUri}/drawing`);
        expect(req.request.method).toEqual('DELETE');
        expect(req.request.url).toEqual(`${drawingsBaseUri}/drawing`);
        expect(req.request.body).toEqual(mockDrawingIds);
      });
    });
  });

  describe('saveDocumentToConvert', () => {
    it('should PUT document to convert', (done) => {
      const documentToConvert: DocumentToConvert = {
        documentId: 'test-documentId',
        estimateId: 'test-estimateId',
        scaleId: NOT_SET_SCALE_ID,
        connectFileId: 'connect-file-id',
      };

      const subject = TestBed.inject(DrawingsService);
      subject.saveDocumentToConvert(documentToConvert).subscribe((result) => {
        expect(result).toEqual(documentToConvert);
        done();
      });

      const httpTestController = TestBed.inject(HttpTestingController);
      const req = httpTestController.expectOne({
        url: `${drawingsBaseUri}/document`,
        method: 'PUT',
      });
      expect(req.request.body).toEqual(documentToConvert);
      req.flush(documentToConvert);
    });
  });

  describe('updateCustomerForDrawingsOfEstimate', () => {
    it('should call update customer endpoint with given estimate id', (done) => {
      const subject = TestBed.inject(DrawingsService);
      subject.updateCustomerForDrawingsOfEstimate('test-estimateId').subscribe((result) => {
        expect(result).toEqual({ drawingsUpdatedCount: 1 });
        done();
      });

      const httpTestController = TestBed.inject(HttpTestingController);
      const req = httpTestController.expectOne({
        url: `${drawingsBaseUri}/drawing/updateCustomer/test-estimateId`,
        method: 'POST',
      });
      req.flush({ drawingsUpdatedCount: 1 });
    });
  });

  describe('updateDrawingStatus', () => {
    it('should send a patch request to replace drawing status', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject: DrawingsService = TestBed.inject(DrawingsService);
      subject.updateDrawingStatus('drawing-1', 1).subscribe((drawings) => {});

      const req = httpTestingController.expectOne(`${drawingsBaseUri}/drawing/drawing-1`);
      expect(req.request.method).toEqual('PATCH');
      expect(req.request.body).toEqual([{ op: 'replace', path: '/status', value: 1 }]);

      req.flush([]);
    });
  });

  describe('getDrawingsWithAnnotations', () => {
    it('should return the drawing Ids which has annotations when successfully fetched from API endpoint', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      subject.getDrawingsWithAnnotations(null).subscribe();

      const req = httpTestingController.expectOne(`${annotationsBaseUri}/annotations/drawinghasannotations/null`);
      expect(req.request.method).toEqual('GET');
    });
  });

  describe('drawingNameExists', () => {
    it('should check for duplicate drawing name', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      let emittedResult = null;
      subject.drawingNameExists('estimate-id', 'drawing-name').subscribe((result) => (emittedResult = result));

      const expectedUrl = drawingsBaseUri + '/drawing/records/exists?estimateId=estimate-id&name=drawing-name';
      const request = httpTestingController.expectOne(expectedUrl);

      expect(request.request.method).toEqual('GET');
      request.flush('true');
      expect(emittedResult).toBeTruthy();
    });
  });

  describe('restoreDrawing', () => {
    it('should restore deleted drawing', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      let emittedResult = null;
      const drawingId = 'drawingId';
      subject.restoreDrawing(drawingId).subscribe((result) => (emittedResult = result));

      const expectedUrl = drawingsBaseUri + '/drawing/restore/' + drawingId;
      const request = httpTestingController.expectOne(expectedUrl);

      expect(request.request.method).toEqual('POST');
      request.flush('true');
      expect(emittedResult).toBeTruthy();
    });
  });

  describe('saveDrawingOverlay', () => {
    it('should save drawing overlay', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      let emittedResult = null;
      const mockOverlay = <DrawingOverlay>{};
      subject.saveDrawingOverlay(mockOverlay).subscribe((result) => (emittedResult = result));

      const expectedUrl = drawingsBaseUri + '/overlay';
      const request = httpTestingController.expectOne(expectedUrl);

      expect(request.request.method).toEqual('POST');
      request.flush(mockOverlay);
      expect(emittedResult).toBeTruthy();
    });
  });

  describe('replaceDrawingOverlay', () => {
    it('should replace drawing overlay', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      let emittedResult = null;
      const mockOverlay = <DrawingOverlay>{ initialDrawingId: '1234' };
      subject.replaceDrawingOverlay(mockOverlay).subscribe((result) => (emittedResult = result));

      const expectedUrl = drawingsBaseUri + '/overlay/replace';
      const request = httpTestingController.expectOne(expectedUrl);

      expect(request.request.method).toEqual('POST');
      request.flush(mockOverlay);
      expect(emittedResult).toBeTruthy();
    });
  });

  describe('updateDrawingOverlay', () => {
    it('should update drawing overlay', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      let emittedResult = null;
      const mockOverlay = <DrawingOverlay>{ initialDrawingId: '1234' };
      subject.updateDrawingOverlay(mockOverlay).subscribe((result) => (emittedResult = result));

      const expectedUrl = drawingsBaseUri + '/overlay/update';
      const request = httpTestingController.expectOne(expectedUrl);

      expect(request.request.method).toEqual('POST');
      request.flush(mockOverlay);
      expect(emittedResult).toBeTruthy();
    });
  });

  describe('getDrawingOverlays', () => {
    it('should get drawing overlays', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const subject: DrawingsService = TestBed.inject(DrawingsService);

      let emittedResult = null;
      subject.getDrawingOverlays('test-id').subscribe((result) => (emittedResult = result));

      const expectedUrl = drawingsBaseUri + '/overlay/test-id';
      const request = httpTestingController.expectOne(expectedUrl);

      expect(request.request.method).toEqual('GET');
      request.flush([]);
      expect(emittedResult).toBeTruthy();
    });
  });

  describe('deleteDrawingOverlay', () => {
    it('should call the delete drawing overlay endpoint using the DELETE request method', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject: DrawingsService = TestBed.inject(DrawingsService);
      subject.deleteDrawingOverlay('drawing-overlay-1').subscribe();

      const req = httpTestingController.expectOne(`${drawingsBaseUri}/overlay/drawing-overlay-1`);
      expect(req.request.method).toEqual('DELETE');
      expect(req.request.url).toEqual(`${drawingsBaseUri}/overlay/drawing-overlay-1`);
    });
  });

  describe('deleteAllAssociatedOverlaysForDrawing', () => {
    it('should call the deleteAllAssociatedOverlaysForDrawing endpoint using the DELETE request method', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const subject: DrawingsService = TestBed.inject(DrawingsService);
      subject.deleteAllAssociatedOverlaysForDrawing('drawing-1').subscribe();

      const req = httpTestingController.expectOne(`${drawingsBaseUri}/overlay/drawing/drawing-1`);
      expect(req.request.method).toEqual('DELETE');
      expect(req.request.url).toEqual(`${drawingsBaseUri}/overlay/drawing/drawing-1`);
    });
  });

  describe('realignDrawingOverlay', () => {
    it('should realign drawing overlay', () => {
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const initialDrawingMatrix = <TransformMatrix>{ a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 };
      const revisedDrawingMatrix = <TransformMatrix>{ a: 7, b: 8, c: 9, d: 10, tx: 11, ty: 12 };
      const partialOverlay = <Partial<DrawingOverlay>>{
        id: 'overlay-id',
        initialDrawingMatrix: initialDrawingMatrix,
        revisedDrawingMatrix: revisedDrawingMatrix
      }

      const subject: DrawingsService = TestBed.inject(DrawingsService);
      subject.patchDrawingOverlay(partialOverlay, 'overlay-id').subscribe((overlay) => {});

      const req = httpTestingController.expectOne(`${drawingsBaseUri}/overlay/overlay-id`);
      expect(req.request.method).toEqual('PATCH');
      expect(req.request.body).toEqual([
        { op: 'replace', path: '/initialDrawingMatrix', value: initialDrawingMatrix },
        { op: 'replace', path: '/revisedDrawingMatrix', value: revisedDrawingMatrix },
      ]);

      req.flush([]);
    });
  });
});
