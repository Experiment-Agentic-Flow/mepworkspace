import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ViewsService } from './views.service';
import { HttpResponse } from '@angular/common/http';
import { ViewsConfig } from '../config/views.config';
import { View } from '@hcworkspace/shared/estimating/drawing-views/model';

describe('ViewsService', () => {
  const config: ViewsConfig = <any>{};
  const uri = 'http://viewsUri';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ViewsService, { provide: ViewsConfig, useFactory: () => config }],
    });
    config.viewsURI = uri;
  });

  it('should be created', () => {
    const service: ViewsService = TestBed.inject(ViewsService);
    expect(service).toBeTruthy();
  });

  describe('getViewsForEstimate', () => {
    it('should return an Observable<View>', () => {
      const dummyViews: View[] = [
        {
          id: 'view-1',
          name: 'view-1',
          viewport: null,
          estimateJobId: 'estimate-1',
          companyId: 'company-1',
          creationDate: null,
          drawingId: 'drawing-1',
          userId: 'user-id',
          userName: 'user-name',
          linkedViewId: null,
          annotationGroupId: null,
        },
        {
          id: 'view-2',
          name: 'view-2',
          viewport: null,
          estimateJobId: 'estimate-1',
          companyId: 'company-1',
          creationDate: null,
          drawingId: 'drawing-1',
          userId: 'user-id',
          userName: 'user-name',
          linkedViewId: null,
          annotationGroupId: null,
        },
      ];

      const viewsService: ViewsService = TestBed.inject(ViewsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let emits = [];
      viewsService.getViewsForEstimate('estimate-1').subscribe((data) => {
        emits = data;
      });

      const req = httpTestingController.expectOne(uri + '/estimate-1');
      req.flush(dummyViews);

      httpTestingController.verify();
      expect(emits.length).toBe(2);
      expect(emits).toEqual(dummyViews);
    });

    it('should be a GET call to views uri', () => {
      const viewsService: ViewsService = TestBed.inject(ViewsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      viewsService.getViewsForEstimate('estimate-1').subscribe();

      const req = httpTestingController.expectOne(uri + '/estimate-1');

      httpTestingController.verify();
      expect(req.request.method).toEqual('GET');
    });

    it('should receive an error on getting views', () => {
      const viewsService: ViewsService = TestBed.inject(ViewsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const errors = [];
      viewsService.getViewsForEstimate('estimate-1').subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const req = httpTestingController.expectOne(uri + '/estimate-1');
      const message = 'Server Error';
      const code = 401;
      req.flush(null, { status: code, statusText: message });

      httpTestingController.verify();

      expect(req.request.method).toEqual('GET');
      expect(req.request.url).toEqual(uri + '/estimate-1');
      expect(errors.length).toEqual(1);
      expect(errors[0].status).toEqual(code);
      expect(errors[0].statusText).toEqual(message);
    });
  });

  describe('getViewNameExists', () => {
    it('should check for existing view name', () => {
      const view: View[] = [
        {
          id: 'view-1',
          name: 'view-1',
          viewport: null,
          estimateJobId: 'estimate-1',
          companyId: 'company-1',
          creationDate: null,
          drawingId: 'drawing-1',
          userId: 'user-id',
          userName: 'user-name',
          linkedViewId: null,
          annotationGroupId: null,
        },
      ];

      const viewsService: ViewsService = TestBed.inject(ViewsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let emits = null;
      viewsService.getViewNameExists('drawing-1', 'view-1').subscribe((data) => {
        emits = data;
      });

      const request = httpTestingController.expectOne(uri + `?drawingId=${view[0].drawingId}&name=${view[0].name}`);
      request.flush('true');

      httpTestingController.verify();
      expect(emits).toEqual('true');
    });

    it('should be a GET call to views uri', () => {
      const view: View[] = [
        {
          id: 'view-1',
          name: 'view-1',
          viewport: null,
          estimateJobId: 'estimate-1',
          companyId: 'company-1',
          creationDate: null,
          drawingId: 'drawing-1',
          userId: 'user-id',
          userName: 'user-name',
          linkedViewId: null,
          annotationGroupId: null,
        },
      ];

      const viewsService: ViewsService = TestBed.inject(ViewsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      viewsService.getViewNameExists('drawing-1', 'view-1').subscribe();

      const req = httpTestingController.expectOne(uri + `?drawingId=${view[0].drawingId}&name=${view[0].name}`);

      httpTestingController.verify();
      expect(req.request.method).toEqual('GET');
    });

    it('should receive an error on getting view name', () => {
      const view: View[] = [
        {
          id: 'view-1',
          name: 'view-1',
          viewport: null,
          estimateJobId: 'estimate-1',
          companyId: 'company-1',
          creationDate: null,
          drawingId: 'drawing-1',
          userId: 'user-id',
          userName: 'user-name',
          linkedViewId: null,
          annotationGroupId: null,
        },
      ];

      const viewsService: ViewsService = TestBed.inject(ViewsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      const errors = [];
      viewsService.getViewNameExists('drawing-1', 'view-1').subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const req = httpTestingController.expectOne(uri + `?drawingId=${view[0].drawingId}&name=${view[0].name}`);
      const message = 'Server Error';
      const code = 401;
      req.flush(null, { status: code, statusText: message });

      httpTestingController.verify();

      expect(req.request.method).toEqual('GET');
      expect(req.request.url).toEqual(uri + `?drawingId=${view[0].drawingId}&name=${view[0].name}`);
      expect(errors.length).toEqual(1);
      expect(errors[0].status).toEqual(code);
      expect(errors[0].statusText).toEqual(message);
    });
  });

  describe('createPinnedView()', () => {
    it('should return an Observable<View>', () => {
      const view: View = {
        id: 'view-1',
        name: 'view-1',
        viewport: null,
        estimateJobId: 'estimate-1',
        companyId: 'company-1',
        creationDate: null,
        drawingId: 'drawing-1',
        userId: 'user-id',
        userName: 'user-name',
        linkedViewId: null,
        annotationGroupId: null,
      };
      const viewsService: ViewsService = TestBed.inject(ViewsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let receivedView;
      viewsService.createPinnedView(view).subscribe((data) => (receivedView = data));

      const request = httpTestingController.expectOne(uri + '/pinned');
      request.flush(view);
      expect(receivedView).toEqual(view);
      httpTestingController.verify();
    });

    it('should be a POST call to save view uri', () => {
      const view: View = {
        id: 'view-1',
        name: 'view-1',
        viewport: null,
        estimateJobId: 'estimate-1',
        companyId: 'company-1',
        creationDate: null,
        drawingId: 'drawing-1',
        userId: 'user-id',
        userName: 'user-name',
        linkedViewId: null,
        annotationGroupId: null,
      };
      const viewsService: ViewsService = TestBed.inject(ViewsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      viewsService.createPinnedView(view).subscribe();

      const saveViewRequest = httpTestingController.expectOne(uri + '/pinned');
      expect(saveViewRequest.request.method).toEqual('POST');
      httpTestingController.verify();
    });

    it('should receive an error on saving view', () => {
      const view: View = {
        id: 'view-1',
        name: 'view-1',
        viewport: null,
        estimateJobId: 'estimate-1',
        companyId: 'company-1',
        creationDate: null,
        drawingId: 'drawing-1',
        userId: 'user-id',
        userName: 'user-name',
        linkedViewId: null,
        annotationGroupId: null,
      };
      const viewsService: ViewsService = TestBed.inject(ViewsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const errors = [];

      viewsService.createPinnedView(view).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const viewSaveRequest = httpTestingController.expectOne(uri + '/pinned');
      const message = 'Server Error';
      const code = 401;
      viewSaveRequest.flush(null, { status: code, statusText: message });

      expect(viewSaveRequest.request.method).toEqual('POST');
      expect(viewSaveRequest.request.url).toEqual(uri + '/pinned');
      expect(errors.length).toEqual(1);
      expect(errors[0].status).toEqual(code);
      expect(errors[0].statusText).toEqual(message);
      httpTestingController.verify();
    });
  });

  describe('createLinkedView()', () => {
    it('should return an Observable<View[]>', () => {
      const openingView = { id: 'view-1' };
      const closingView = { id: 'view-2' };

      const viewsService: ViewsService = TestBed.inject(ViewsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let receivedView;
      viewsService.createLinkedView(openingView, closingView).subscribe((data) => (receivedView = data));

      const request = httpTestingController.expectOne(uri + '/linked');
      request.flush([openingView, closingView]);
      expect(receivedView).toEqual([openingView, closingView]);
      httpTestingController.verify();
    });

    it('should be a POST call to save view uri', () => {
      const openingView = { id: 'view-1' };
      const closingView = { id: 'view-2' };
      const viewsService: ViewsService = TestBed.inject(ViewsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      viewsService.createLinkedView(openingView, closingView).subscribe();

      const saveViewRequest = httpTestingController.expectOne(uri + '/linked');
      expect(saveViewRequest.request.method).toEqual('POST');
      httpTestingController.verify();
    });

    it('should receive an error on saving view', () => {
      const openingView = { id: 'view-1' };
      const closingView = { id: 'view-2' };
      const viewsService: ViewsService = TestBed.inject(ViewsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const errors = [];

      viewsService.createLinkedView(openingView, closingView).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const viewSaveRequest = httpTestingController.expectOne(uri + '/linked');
      const message = 'Server Error';
      const code = 401;
      viewSaveRequest.flush(null, { status: code, statusText: message });

      expect(viewSaveRequest.request.method).toEqual('POST');
      expect(viewSaveRequest.request.url).toEqual(uri + '/linked');
      expect(errors.length).toEqual(1);
      expect(errors[0].status).toEqual(code);
      expect(errors[0].statusText).toEqual(message);
      httpTestingController.verify();
    });
  });

  describe('deletePinnedView()', () => {
    it('should return an Observable<View[]>', () => {
      const view: View[] = [
        {
          id: 'view-1',
          name: 'view-1',
          viewport: null,
          estimateJobId: 'estimate-1',
          companyId: 'company-1',
          creationDate: null,
          drawingId: 'drawing-1',
          userId: 'user-id',
          userName: 'user-name',
          linkedViewId: null,
          annotationGroupId: null,
        },
        {
          id: 'view-2',
          name: 'view-2',
          viewport: null,
          estimateJobId: 'estimate-2',
          companyId: 'company-2',
          creationDate: null,
          drawingId: 'drawing-2',
          userId: 'user-id',
          userName: 'user-name',
          linkedViewId: null,
          annotationGroupId: null,
        },
      ];

      const viewsService: ViewsService = TestBed.inject(ViewsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let receivedView;
      viewsService.deletePinnedView(view[0]).subscribe((data) => (receivedView = data));

      const request = httpTestingController.expectOne(uri + `?drawingId=${view[0].drawingId}&viewId=${view[0].id}`);
      request.flush(view);
      expect(receivedView).toEqual(view);
      httpTestingController.verify();
    });

    it('should be a DELETE call to delete view uri', () => {
      const view: View[] = [
        {
          id: 'view-1',
          name: 'view-1',
          viewport: null,
          estimateJobId: 'estimate-1',
          companyId: 'company-1',
          creationDate: null,
          drawingId: 'drawing-1',
          userId: 'user-id',
          userName: 'user-name',
          linkedViewId: null,
          annotationGroupId: null,
        },
      ];
      const viewsService: ViewsService = TestBed.inject(ViewsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      viewsService.deletePinnedView(view[0]).subscribe();

      const saveViewRequest = httpTestingController.expectOne(
        uri + `?drawingId=${view[0].drawingId}&viewId=${view[0].id}`
      );
      expect(saveViewRequest.request.method).toEqual('DELETE');
      httpTestingController.verify();
    });

    it('should receive an error on deleting view', () => {
      const view: View[] = [
        {
          id: 'view-1',
          name: 'view-1',
          viewport: null,
          estimateJobId: 'estimate-1',
          companyId: 'company-1',
          creationDate: null,
          drawingId: 'drawing-1',
          userId: 'user-id',
          userName: 'user-name',
          linkedViewId: null,
          annotationGroupId: null,
        },
      ];
      const viewsService: ViewsService = TestBed.inject(ViewsService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      const errors = [];

      viewsService.deletePinnedView(view[0]).subscribe({
        error: (result) => {
          errors.push(result);
        },
      });

      const viewSaveRequest = httpTestingController.expectOne(
        uri + `?drawingId=${view[0].drawingId}&viewId=${view[0].id}`
      );
      const message = 'Server Error';
      const code = 401;
      viewSaveRequest.flush(null, { status: code, statusText: message });

      expect(viewSaveRequest.request.method).toEqual('DELETE');
      expect(viewSaveRequest.request.url).toEqual(uri + `?drawingId=${view[0].drawingId}&viewId=${view[0].id}`);
      expect(errors.length).toEqual(1);
      expect(errors[0].status).toEqual(code);
      expect(errors[0].statusText).toEqual(message);
      httpTestingController.verify();
    });
  });
});
