import { TestBed } from '@angular/core/testing';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { EMPTY, Observable, of, Subject } from 'rxjs';
import { NotifyDetachedWindowService } from './annotations-notify-detached-window.service';
import { KnownAppWindow, MultiWindowModule, MultiWindowService } from 'ngx-multi-window';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { MockService } from 'ng-mocks';

describe('NotifyDetachedWindowService', () => {
  let drawingsApi: DrawingsApi;
  let multiWindowService: MultiWindowService;

  beforeEach(() => {
    multiWindowService = MockService(MultiWindowService);

    drawingsApi = MockService(DrawingsApi);
    drawingsApi.selectedDrawing$ = EMPTY;

    TestBed.configureTestingModule({
      imports: [MultiWindowModule],
      providers: [
        NotifyDetachedWindowService,
        { provide: DrawingsApi, useFactory: () => drawingsApi },
        { provide: MultiWindowService, useValue: multiWindowService },
      ],
    });
  });

  it('should be created', () => {
    const service: NotifyDetachedWindowService = TestBed.inject(NotifyDetachedWindowService);
    expect(service).toBeTruthy();
  });

  it('should assign selectedDrawing$ to activeDrawing ', () => {
    drawingsApi.selectedDrawing$ = of({ id: 'drawingId' } as Drawing);
    const notifyDetachedWindowService = TestBed.inject(NotifyDetachedWindowService);
    drawingsApi.selectedDrawing$.subscribe((data) => {
      expect(notifyDetachedWindowService.activeDrawing).toEqual(data);
    });
  });

  describe('notifyActiveAnnotationsUpdated', () => {
    let notifyDetachedWindowService: NotifyDetachedWindowService;

    beforeEach(() => {
      drawingsApi.selectedDrawing$ = of({ id: 'drawingId' } as Drawing);

      notifyDetachedWindowService = TestBed.inject(NotifyDetachedWindowService);
    });

    it('should call getKnownWindows  ', () => {
      const windows = [
        {
          heartbeat: 1652242443509,
          id: 'h61y4r1zgorse',
          name: 'AppWindow h61y4r1zgorse',
          self: false,
          stalled: false,
        },
      ];

      jest.spyOn(multiWindowService, 'getKnownWindows').mockReturnValue(windows);

      notifyDetachedWindowService.notifyActiveAnnotationsUpdated();

      expect(multiWindowService.getKnownWindows).toHaveBeenCalled();
    });

    it('should notify all detached windows', () => {
      const currentWindowId = 'current-window-Id';
      jest.spyOn(multiWindowService, 'id', 'get').mockReturnValue(currentWindowId);

      const allWindows: KnownAppWindow[] = [
        {
          id: currentWindowId,
          name: 'current-window-name',
        } as KnownAppWindow,
        {
          id: 'detached-window-Id1',
          name: 'detached-window-name1',
        } as KnownAppWindow,
        {
          id: 'detached-window-Id2',
          name: 'detached-window-name2',
        } as KnownAppWindow,
      ];

      jest.spyOn(multiWindowService, 'getKnownWindows').mockReturnValue(allWindows);
      jest.spyOn(multiWindowService, 'sendMessage'); //.mockReturnValue(allWindows);

      notifyDetachedWindowService.notifyActiveAnnotationsUpdated();

      expect(multiWindowService.getKnownWindows).toHaveBeenCalled();

      expect(multiWindowService.sendMessage).toHaveBeenCalledTimes(allWindows.length - 1);

      expect(multiWindowService.sendMessage).toHaveBeenCalledWith('detached-window-Id1', 'annotationsUpdated', {
        drawingId: 'drawingId',
      });
      expect(multiWindowService.sendMessage).toHaveBeenCalledWith('detached-window-Id2', 'annotationsUpdated', {
        drawingId: 'drawingId',
      });
    });
  });

  describe('notifyActiveAnnotationsUpdated when there is no active drawing', () => {
    it('should not notify windows when there is no active drawing', () => {
      drawingsApi.selectedDrawing$ = EMPTY;
      const notifyDetachedWindowService = TestBed.inject(NotifyDetachedWindowService);

      jest.spyOn(multiWindowService, 'getKnownWindows');
      jest.spyOn(multiWindowService, 'sendMessage');

      notifyDetachedWindowService.notifyActiveAnnotationsUpdated();

      expect(multiWindowService.getKnownWindows).not.toHaveBeenCalled();
      expect(multiWindowService.sendMessage).not.toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe from any observables', () => {
      const service = TestBed.inject(NotifyDetachedWindowService);
      jest.spyOn(service.unsubscribe, 'next');

      service.ngOnDestroy();

      expect(service.unsubscribe.next).toHaveBeenCalledTimes(1);
    });
  });
});
