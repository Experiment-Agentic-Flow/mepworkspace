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
  beforeEach(() => {
    const store: Store<any> = <any>{
      select: () => {}
    };

    const configStub = <any>{
      get drawingsURI() {
        return;
      },
      get drawingsConvertURI() {
        return;
      },
      getSelectedEstimateId: null
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        DrawingsService,
        { provide: DrawingsConfig, useFactory: () => configStub },
        { provide: EstimatesFacade, useFactory: () => ({}) },
        { provide: AuthFacade, useFactory: () => ({}) },
        { provide: Store, useFactory: () => store }
      ]
    });
  });

  afterEach(() => {
    const httpTestingController = TestBed.get(HttpTestingController);
    httpTestingController.verify();
  });

  it('should be created', inject([DrawingsService], (subject: DrawingsService) => {
    expect(subject).toBeTruthy();
  }));

  describe('convertDrawing', () => {
    it('should make a post request to the convert endpoint with the correct body', () => {
      const authFacadeMock = TestBed.get(AuthFacade);
      authFacadeMock.userId$ = of('user-id');

      const configStub = TestBed.get(DrawingsConfig);
      spyOnProperty(configStub, 'drawingsConvertURI').and.returnValue('http://convert.com/convert');

      const httpTestingController = TestBed.get(HttpTestingController);

      const subject = TestBed.get(DrawingsService);
      subject.convertDrawing('convert-id', 'filename.pdf').subscribe();

      const req = httpTestingController.expectOne('http://convert.com/convert');
      expect(req.request.body).toEqual({ convertId: 'convert-id', fileName: 'filename.pdf', userId: 'user-id' });
      expect(req.request.method).toBe('POST');
    });

    //   it('should make a post request to the begin endpoint with the correct data to convert the drawing', inject([DrawingsService], (subject: DrawingsService) => {

    //     spyOn(store, 'select').and.returnValue(of('estimate-id'));
    //     const authFacadeMock = TestBed.get(AuthFacade);
    //     authFacadeMock.userId$ = of('user-id');

    //     subject.convertDrawing('drawing-id', 'filename.pdf')
    //       .subscribe();

    //     httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});

    //     const req = httpTestingController.expectOne('http://drawings.com/conversion/convert/begin');

    //     expect(req.request.body).toEqual({
    //       drawingId: 'drawing-id',
    //       jobId: 'estimate-id',
    //       userId: 'user-id',
    //       fileName: 'filename.pdf',
    //       colorize: true,
    //       dpi: 150,
    //       incomingFormat: "pdf",
    //       outputFormat: "png",
    //       pageToConvert: null
    //     });
    it('should make a single post request to the begin conversion with the correct data to convert the drawing', inject([DrawingsService], (subject: DrawingsService) => {

      const storeSource = new ReplaySubject(2);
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

    //     expect(req.request.method).toBe('POST');
    //   }));

    //   it('should make a post requests to the query/job with jobId and includeOnlyPending = true', fakeAsync(() => inject([DrawingsService], (subject: DrawingsService) => {

    //     spyOn(store, 'select').and.returnValue(of('estimate-id'));

    //     subject.convertDrawing('drawing-id', 'filename.pdf')
    //       .subscribe();

    //     httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});
    //     httpTestingController.match('http://drawings.com/conversion/convert/begin')[0].flush({});

    //     tick(1000);

    //     const req = httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job');

    //     expect(req.request.body).toEqual({
    //       includeOnlyPending: true,
    //       jobId: 'estimate-id'
    //     });

    //     expect(req.request.method).toBe('POST');
    //   })));

    //   it('should make a post requests to the query/job endpoint until no entry for the drawing is found and emits one notification when finished', inject([DrawingsService], fakeAsync((subject: DrawingsService) => {

    //     spyOn(store, 'select').and.returnValue(of('estimate-id'));

    //     const authFacadeMock = TestBed.get(AuthFacade);
    //     authFacadeMock.userId$ = of('user-id');

    //     subject.convertDrawing('drawing-id', 'filename.pdf').pipe(count())
    //       .subscribe(emitCount => expect(emitCount).toBe(1));

    //     httpTestingController.match('http://drawings.com/takeoff/convert')[0].flush({});
    //     httpTestingController.match('http://drawings.com/conversion/convert/begin')[0].flush({});

    //     tick(1000);
    //     httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job').flush([{ id: 'drawing-id' }, { id: 'drawing-id-other' }]);
    //     tick(1000);
    //     httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job').flush([{ id: 'drawing-id' }, { id: 'drawing-id-other' }]);
    //     tick(1000);
    //     httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job').flush([{ id: 'drawing-id' }, { id: 'drawing-id-other' }]);
    //     tick(1000);
    //     httpTestingController.expectOne('http://drawings.com/conversion/convert/query/job').flush([{ id: 'drawing-id-other' }]); // no entry for drawing id so job is finished
    //     tick(1000);
    //     httpTestingController.expectNone('http://drawings.com/conversion/convert/query/job'); // after job has finished confirm polling has stopped as well
    //   })));
    // });
  });

  describe('getDrawingsForEstimate', () => {

    it('should make a request to the drawings endpoint with the specified id', () => {
      const subject = TestBed.get(DrawingsService);
      const store = TestBed.get(Store);
      spyOn(store, 'select').and.returnValue(of('estimate-id'));

      const configStub = TestBed.get(DrawingsConfig);
      spyOnProperty(configStub, 'drawingsURI').and.returnValue('http://drawings.com/drawing');

      const httpTestingController = TestBed.get(HttpTestingController);
      subject.getDrawingsForEstimate().subscribe(drawings => {});

      const req = httpTestingController.expectOne('http://drawings.com/drawing/list/estimate-id');
      expect(req.request.method).toEqual('GET');

      req.flush({ data: [] });
    });

    it('should not make a request to the drawings endpoint when the estimate id is undefined', () => {
      const subject = TestBed.get(DrawingsService);

      const store = TestBed.get(Store);
      spyOn(store, 'select').and.returnValue(of(undefined));

      const httpTestingController = TestBed.get(HttpTestingController);
      subject.getDrawingsForEstimate().subscribe(drawings => {});

      const calls = httpTestingController.match(request => true); // match fn should never be evaluated if there are no http requests
      expect(calls.length).toEqual(0);

      httpTestingController.verify();
    });

    it('should return drawings', () => {
      const subject = TestBed.get(DrawingsService);

      const store = TestBed.get(Store);
      spyOn(store, 'select').and.returnValue(of('estimate-id'));

      const configStub = TestBed.get(DrawingsConfig);
      spyOnProperty(configStub, 'drawingsURI').and.returnValue('http://drawings.com/drawing');

      const httpTestingController = TestBed.get(HttpTestingController);

      subject.getDrawingsForEstimate().subscribe((drawings: Drawing[]) => {
        expect(drawings).toEqual(<any>[{ name: 'drawing' }]);
      });

      const req = httpTestingController.expectOne('http://drawings.com/drawing/list/estimate-id');
      req.flush({ data: [{ name: 'drawing' }] });
    });

    it('should not return drawings where deleted is true', () => {
      const subject = TestBed.get(DrawingsService);

      const store = TestBed.get(Store);
      spyOn(store, 'select').and.returnValue(of('estimate-id'));

      const configStub = TestBed.get(DrawingsConfig);
      spyOnProperty(configStub, 'drawingsURI').and.returnValue('http://drawings.com/drawing');

      const httpTestingController = TestBed.get(HttpTestingController);

      subject.getDrawingsForEstimate().subscribe((drawings: Drawing[]) => {
        expect(drawings.length).toEqual(0);
      });

      const req = httpTestingController.expectOne('http://drawings.com/drawing/list/estimate-id');
      req.flush({ data: [{ name: 'drawing', deleted: true }] });
    });
  });

  describe('updateDrawingName', () => {
    it('should send a patch request to replace drawing name', () => {
      const subject = TestBed.get(DrawingsService);

      const store = TestBed.get(Store);
      spyOn(store, 'select').and.returnValue(of('estimate-id'));

      const httpTestingController = TestBed.get(HttpTestingController);

      const configStub = TestBed.get(DrawingsConfig);
      spyOnProperty(configStub, 'drawingsURI').and.returnValue('http://drawings.com/drawing');

      subject.updateDrawingName('drawing-1', 'new name').subscribe(drawings => {});

      const req = httpTestingController.expectOne('http://drawings.com/drawing/drawing-1');
      expect(req.request.method).toEqual('PATCH');
      expect(req.request.body).toEqual([{ op: 'replace', path: '/name', value: 'new name' }]);

      req.flush([]);
    });
  });

  describe('deleteDrawing', () => {
    it('should call the delete drawing endpoint using the DELETE request method', () => {
      const subject = TestBed.get(DrawingsService);

      const httpTestingController = TestBed.get(HttpTestingController);

      const configStub = TestBed.get(DrawingsConfig);
      spyOnProperty(configStub, 'drawingsURI').and.returnValue('http://drawings.com/drawing');

      subject.deleteDrawing('drawing-1').subscribe();

      const req = httpTestingController.expectOne('http://drawings.com/drawing/drawing-1');
      expect(req.request.method).toEqual('DELETE');
      expect(req.request.url).toEqual('http://drawings.com/drawing/drawing-1');
    });
  });
});
