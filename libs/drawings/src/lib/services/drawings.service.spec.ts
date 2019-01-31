import { TestBed, inject, tick, fakeAsync } from '@angular/core/testing';
import { DrawingsService } from './drawings.service';
import { DrawingsConfig } from '../config/drawings.config';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { count } from 'rxjs/operators';
import { EstimatesFacade } from '@hcworkspace/persist';
import { of, ReplaySubject } from 'rxjs';
import { AuthFacade } from '@hcworkspace/persist';
import { Store } from '@ngrx/store';
import { Drawing } from '../models/drawing-model';

describe('DrawingService', () => {
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    const store = <any>{
      select: () => { }
    };
    const drawingConfig = <any>{
      get drawingsURI() { return 'http://drawings.com' },
      get getSelectedEstimateId() { return null; }
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DrawingsService,
        { provide: DrawingsConfig, useFactory: () => drawingConfig },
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
      const store = TestBed.get(Store);
      spyOn(store, 'select').and.returnValue(of('estimate-id'));
      const authFacadeMock = TestBed.get(AuthFacade);
      authFacadeMock.userId$ = of('user-id');

      subject.convertDrawing('drawing-id', 'filename.pdf')
        .subscribe();

      const req = httpTestingController.expectOne('http://drawings.com/takeoff/convert');
      expect(req.request.body).toEqual({ drawingId: 'drawing-id', drawingType: 0 });
      expect(req.request.method).toBe('POST');
    }));

    it('should make a single post request to the begin conversion with the correct data to convert the drawing', inject([DrawingsService], (subject: DrawingsService) => {

      const storeSource = new ReplaySubject(2);
      const store = TestBed.get(Store);
      spyOn(store, 'select').and.returnValue(storeSource.asObservable());
      storeSource.next('estimate-id-1');
      storeSource.next('estimate-id-2');

      const authFacadeMock = TestBed.get(AuthFacade);
      authFacadeMock.userId$ = of('user-id');

      subject.convertDrawing('drawing-id', 'filename.pdf').subscribe();

      httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});

      const req = httpTestingController.expectOne('http://drawings.com/conversion/convert/begin');

      expect(req.request.method).toBe('POST');

      expect(req.request.body).toEqual({
        drawingId: 'drawing-id',
        jobId: 'estimate-id-1',
        userId: 'user-id',
        fileName: 'filename.pdf',
        colorize: true,
        dpi: 150,
        incomingFormat: "pdf",
        outputFormat: "png",
        pageToConvert: null
      });

    }));

    it('should make a post requests to the query/job with jobId and includeOnlyPending = true', fakeAsync(() => inject([DrawingsService], (subject: DrawingsService) => {
      const store = TestBed.get(Store);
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
      const store = TestBed.get(Store);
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
      const store = TestBed.get(Store);
      spyOn(store, 'select').and.returnValue(of('estimate-id'));

      const subject = TestBed.get(DrawingsService);
      subject.getDrawingsForEstimate().subscribe(drawings => { });

      const req = httpTestingController.expectOne('http://drawings.com/takeoff/drawing/job/estimate-id')
      expect(req.request.method).toEqual('GET');

      req.flush({ data: [] });
    });

    it('should not make a request to the drawings endpoint when the estimate id is undefined', () => {
      const store = TestBed.get(Store);
      spyOn(store, 'select').and.returnValue(of(undefined));
      const subject = TestBed.get(DrawingsService);


      subject.getDrawingsForEstimate().subscribe(drawings => { });

      const calls = httpTestingController.match(request => true); // match fn should never be evaluated if there are no http requests
      expect(calls.length).toEqual(0);

      httpTestingController.verify();

    });


    it('should return drawings', () => {
      const store = TestBed.get(Store);
      spyOn(store, 'select').and.returnValue(of('estimate-id'));

      const subject = TestBed.get(DrawingsService);

      subject.getDrawingsForEstimate().subscribe((drawings: Drawing[]) => {
        expect(drawings).toEqual(<any>[{ name: 'drawing' }])
      });

      const req = httpTestingController.expectOne('http://drawings.com/takeoff/drawing/job/estimate-id');
      req.flush({ data: [{ name: 'drawing' }] });
    });

    it('should not return drawings where deleted is true', () => {
      const store = TestBed.get(Store);
      spyOn(store, 'select').and.returnValue(of('estimate-id'));

      const subject = TestBed.get(DrawingsService);

      subject.getDrawingsForEstimate().subscribe((drawings: Drawing[]) => {
        expect(drawings.length).toEqual(0)
      });

      const req = httpTestingController.expectOne('http://drawings.com/takeoff/drawing/job/estimate-id');
      req.flush({ data: [{ name: 'drawing', deleted: true }] });
    });

  });

  describe('updateDrawingName', () => {
    it('should send a patch request to replace drawing name', () => {
      const store = TestBed.get(Store);
      spyOn(store, 'select').and.returnValue(of('estimate-id'));

      const subject = TestBed.get(DrawingsService);
      subject.updateDrawingName('drawing-1', 'new name').subscribe(drawings => { });

      const req = httpTestingController.expectOne('http://drawings.com/takeoff/drawing/drawing-1');
      expect(req.request.method).toEqual('PATCH');
      expect(req.request.body).toEqual([{ op: 'replace', path: '/name', value: 'new name' }]);

      req.flush([]);
    });
  });

  describe('updateDrawingOrder', () => {
    it('should send a patch request to update the drawing order', () => {

      const config = TestBed.get(DrawingsConfig)
      spyOnProperty(config, 'drawingsURI').and.returnValue('http://drawingsUri');

      const subject = TestBed.get(DrawingsService);
      subject.updateDrawingName('drawing-1', '1').subscribe(drawings => { });

      const req = httpTestingController.expectOne('http://drawingsUri/takeoff/drawing/drawing-1');
      expect(req.request.method).toEqual('PATCH');
      expect(req.request.body).toEqual([{ op: 'replace', path: '/name', value: '1' }]);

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
