import { TestBed, inject, tick, fakeAsync } from '@angular/core/testing';
import { DrawingsService } from './drawings.service';
import { DrawingsConfig } from '../config/drawings.config';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { count } from 'rxjs/operators';
import { EstimatesFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { AuthFacade } from '@hcworkspace/authenticate';

describe('DrawingService', () => {
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ HttpClientTestingModule ],
      providers: [
        DrawingsService,
        { provide: DrawingsConfig, useValue: { drawingsURI: 'http://drawings.com' } },
        { provide: EstimatesFacade, useFactory: () => ({ }) },
        { provide: AuthFacade, useFactory: () => ({ }) }
      ]
    });

    httpTestingController = TestBed.get(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', inject([DrawingsService], (subject: DrawingsService) => {
    expect(subject).toBeTruthy();
  }));

  describe('convertDrawing', () => {
    it('should make a post request to the convert endpoint with the correct body', inject([DrawingsService], (subject: DrawingsService) => {
      const estimatesFacadeMock = TestBed.get(EstimatesFacade);
      estimatesFacadeMock.selectedEstimates$ = of({ id: 'estimate-id-aaa' });

      const authFacadeMock = TestBed.get(AuthFacade);
      authFacadeMock.userId$ = of('user-id-aaa');

      subject.convertDrawing('drawing-id-zzz', 'filename.pdf')
        .subscribe();

      const req = httpTestingController.expectOne('http://drawings.com/takeoff/convert');
      expect(req.request.body).toEqual({ drawingId: 'drawing-id-zzz', drawingType: 0 });
      expect(req.request.method).toBe('POST');
    }));

    it('should make a post request to the begin endpoint with the correct data to convert the drawing', inject([DrawingsService], (subject: DrawingsService) => {
      const estimatesFacadeMock = TestBed.get(EstimatesFacade);
      estimatesFacadeMock.selectedEstimates$ = of({ id: 'estimate-id-ccc' });

      const authFacadeMock = TestBed.get(AuthFacade);
      authFacadeMock.userId$ = of('user-id-ddd');

      subject.convertDrawing('drawing-id-aaa', 'filename.pdf')
        .subscribe();

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});

      const req = httpTestingController.expectOne('http://drawings.com/conversion/convert/begin');

      expect(req.request.body).toEqual({
        drawingId: 'drawing-id-aaa',
        jobId: 'estimate-id-ccc',
        userId: 'user-id-ddd',
        fileName: 'filename.pdf',
        colorize: true,
        dpi: 150,
        incomingFormat: "pdf",
        outputFormat: "png",
        pageToConvert: null
      });
      
      expect(req.request.method).toBe('POST');    
    }));

    it('should make a post requests to the query/job with jobId and includeOnlyPending = true', fakeAsync(() => inject([DrawingsService], (subject: DrawingsService) => {
      subject.convertDrawing('drawing-id-aaa', 'filename.pdf')
        .subscribe();

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});
      httpTestingController.match('http://drawings.com/conversion/convert/begin')[0].flush({});

      tick(1000);

      const req = httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job');

      expect(req.request.body).toEqual({
        includeOnlyPending: true,
        jobId: 'estimate-id-ccc'
      });

      expect(req.request.method).toBe('POST');
    })));
    
    it('should make a post requests to the query/job endpoint until no entry for the drawing is found and emits one notification when finished', inject([DrawingsService], fakeAsync((subject: DrawingsService) => {
      const estimatesFacadeMock = TestBed.get(EstimatesFacade);
      estimatesFacadeMock.selectedEstimates$ = of({ id: 'estimate-id-ccc' });

      const authFacadeMock = TestBed.get(AuthFacade);
      authFacadeMock.userId$ = of('user-id-ddd');

      subject.convertDrawing('drawing-id-aaa', 'filename.pdf').pipe(count())
        .subscribe(emitCount => expect(emitCount).toBe(1));

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});
      httpTestingController.match('http://drawings.com/conversion/convert/begin')[0].flush({});

      tick(1000);
      httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job').flush([{ id: 'drawing-id-aaa' }, { id: 'drawing-id-bbb' }]);
      tick(1000);
      httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job').flush([{ id: 'drawing-id-aaa' }, { id: 'drawing-id-bbb' }]);
      tick(1000);
      httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job').flush([{ id: 'drawing-id-aaa' }, { id: 'drawing-id-bbb' }]);
      tick(1000);
      httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job').flush([{ id: 'drawing-id-bbb' }]); // no entry for drawing id so job is finished
      tick(1000);
      httpTestingController.expectNone('http://drawings.com/conversion/convert/query/job'); // after job has finished confirm polling has stopped as well
    })));
  });

  describe('getDrawingForEstimate', () => {
    it('should make a request to the drawings endpoint with the specified id', inject([DrawingsService], (subject: DrawingsService) => {   
      subject.getDrawingsForEstimate('A').subscribe(drawings => {});

      const req = httpTestingController.expectOne('http://drawings.com/takeoff/drawing/job/A')
      expect(req.request.method).toEqual('GET');

      req.flush([]);
    }));

    it('should return drawings', inject([DrawingsService], (subject: DrawingsService) => {
      subject.getDrawingsForEstimate('A').subscribe((drawings: any) => {
        expect(drawings).toEqual(['drawing'])
      });

      const req = httpTestingController.expectOne('http://drawings.com/takeoff/drawing/job/A');
      req.flush({ data: ['drawing']});
    }));
  });

  describe('updateDrawingName', () => {
    it('should send a patch request to replace drawing name', inject([DrawingsService], (subject: DrawingsService) => {  
      subject.updateDrawingName('drawing-1', 'new name').subscribe(drawings => {});

      const req = httpTestingController.expectOne('http://drawings.com/takeoff/drawing/drawing-1')
      expect(req.request.method).toEqual('PATCH');
      expect(req.request.body).toEqual([{ op: 'replace', path: '/name', value: 'new name' }]);
  
      req.flush([]);
    }));
  });
});
