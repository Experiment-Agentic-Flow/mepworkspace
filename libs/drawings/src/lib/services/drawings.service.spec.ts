import { TestBed, inject, tick, fakeAsync } from '@angular/core/testing';
import { DrawingsService, DrawingsResult } from './drawings.service';
import { DrawingsConfig } from '../config/drawings.config';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { count } from 'rxjs/operators';
import { EstimatesFacade } from '@hcworkspace/persist';
import { of, Observable } from 'rxjs';
import { AuthFacade } from '@hcworkspace/authenticate';
import { Store } from '@ngrx/store';
import { Drawing } from '../models/drawing-model';

describe('DrawingService', () => {
  let httpTestingController: HttpTestingController;
  let store: Store<any>;

  beforeEach(() => {
    store=<any>{
      select: () => { }
    };
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DrawingsService,
        { provide: DrawingsConfig, useValue: { drawingsURI: 'http://drawings.com' }, getSelectedEstimateId: null },
        { provide: EstimatesFacade, useFactory: () => ({}) },
        { provide: AuthFacade, useFactory: () => ({}) },
        { provide: Store, useFactory: () => store }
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

      spyOn(store, 'select').and.returnValue(of('estimate-id'));
      const authFacadeMock = TestBed.get(AuthFacade);
      authFacadeMock.userId$ = of('user-id');

      subject.convertDrawing('drawing-id', 'filename.pdf')
        .subscribe();

      const req = httpTestingController.expectOne('http://drawings.com/takeoff/convert');
      expect(req.request.body).toEqual({ drawingId: 'drawing-id', drawingType: 0 });
      expect(req.request.method).toBe('POST');
    }));

    it('should make a post request to the begin endpoint with the correct data to convert the drawing', inject([DrawingsService], (subject: DrawingsService) => {

      spyOn(store, 'select').and.returnValue(of('estimate-id'));
      const authFacadeMock = TestBed.get(AuthFacade);
      authFacadeMock.userId$ = of('user-id');

      subject.convertDrawing('drawing-id', 'filename.pdf')
        .subscribe();

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});

      const req = httpTestingController.expectOne('http://drawings.com/conversion/convert/begin');

      expect(req.request.body).toEqual({
        drawingId: 'drawing-id',
        jobId: 'estimate-id',
        userId: 'user-id',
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
      
      spyOn(store, 'select').and.returnValue(of('estimate-id'));

      subject.convertDrawing('drawing-id', 'filename.pdf')
        .subscribe();

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});
      httpTestingController.match('http://drawings.com/conversion/convert/begin')[0].flush({});

      tick(1000);

      const req = httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job');

      expect(req.request.body).toEqual({
        includeOnlyPending: true,
        jobId: 'estimate-id'
      });

      expect(req.request.method).toBe('POST');
    })));
    
    it('should make a post requests to the query/job endpoint until no entry for the drawing is found and emits one notification when finished', inject([DrawingsService], fakeAsync((subject: DrawingsService) => {

      spyOn(store, 'select').and.returnValue(of('estimate-id'));

      const authFacadeMock = TestBed.get(AuthFacade);
      authFacadeMock.userId$ = of('user-id');

      subject.convertDrawing('drawing-id', 'filename.pdf').pipe(count())
        .subscribe(emitCount => expect(emitCount).toBe(1));

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});
      httpTestingController.match('http://drawings.com/conversion/convert/begin')[0].flush({});

      tick(1000);
      httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job').flush([{ id: 'drawing-id' }, { id: 'drawing-id-other' }]);
      tick(1000);
      httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job').flush([{ id: 'drawing-id' }, { id: 'drawing-id-other' }]);
      tick(1000);
      httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job').flush([{ id: 'drawing-id' }, { id: 'drawing-id-other' }]);
      tick(1000);
      httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job').flush([{ id: 'drawing-id-other' }]); // no entry for drawing id so job is finished
      tick(1000);
      httpTestingController.expectNone('http://drawings.com/conversion/convert/query/job'); // after job has finished confirm polling has stopped as well
    })));
  });

  describe('getDrawingForEstimate', () => {
    
   it('should make a request to the drawings endpoint with the specified id', () => {

      const subject = TestBed.get(DrawingsService);
      spyOn(store, 'select').and.returnValue(of('estimate-id'));
      subject.getDrawingsForEstimate().subscribe(drawings => { });
      
      const req = httpTestingController.expectOne('http://drawings.com/takeoff/drawing/job/estimate-id')
      expect(req.request.method).toEqual('GET');

     req.flush({ data: [] } );
    });

    it('should not make a request to the drawings endpoint when the estimate id is undefined', () => {
        
        const subject = TestBed.get(DrawingsService);

        spyOn(store, 'select').and.returnValue(of(undefined));
        subject.getDrawingsForEstimate().subscribe(drawings => { });
        
        const calls = httpTestingController.match(request => true); // match fn should never be evaluated if there are no http requests
        expect(calls.length).toEqual(0);
      
        httpTestingController.verify();

    });


    it('should return drawings result object with drawings and jobId', () => {

      const subject = TestBed.get(DrawingsService);
      spyOn(store, 'select').and.returnValue(of('estimate-id'));

      subject.getDrawingsForEstimate().subscribe((result: DrawingsResult) => {
        expect(result).toEqual(<any>{ drawings: [{ name: 'drawing' }], estimateId: 'estimate-id' })
      });

      const req = httpTestingController.expectOne('http://drawings.com/takeoff/drawing/job/estimate-id');
      req.flush({ data: [{name: 'drawing'}] });
    });

    it('should not return drawings where deleted is true', () => {

      const subject = TestBed.get(DrawingsService);
      spyOn(store, 'select').and.returnValue(of('estimate-id'));
      subject.getDrawingsForEstimate().subscribe((result: DrawingsResult) => {
        expect(result.drawings.length).toEqual(0)
      });

      const req = httpTestingController.expectOne('http://drawings.com/takeoff/drawing/job/estimate-id');
      req.flush({ data: [{name: 'drawing', deleted: true}] });
    });

  });

  describe('updateDrawingName', () => {
    it('should send a patch request to replace drawing name', () => {
      
      const subject = TestBed.get(DrawingsService);
      spyOn(store, 'select').and.returnValue(of('estimate-id'));

      subject.updateDrawingName('drawing-1', 'new name').subscribe(drawings => { });

      const req = httpTestingController.expectOne('http://drawings.com/takeoff/drawing/drawing-1');
      expect(req.request.method).toEqual('PATCH');
      expect(req.request.body).toEqual([{ op: 'replace', path: '/name', value: 'new name' }]);
  
      req.flush([]);
    });
  });

  describe('deleteDrawing', () => {

    it('should call the delete drawing endpoint using the DELETE request method', () => {

      const subject = TestBed.get(DrawingsService);
      subject.deleteDrawing('drawing-1').subscribe();
      
      const req = httpTestingController.expectOne('http://drawings.com/takeoff/drawing/drawing-1');
      expect(req.request.method).toEqual('DELETE');
      expect(req.request.url).toEqual('http://drawings.com/takeoff/drawing/drawing-1');

    });
  });
});
