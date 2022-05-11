import { TestBed } from '@angular/core/testing';
import { StateService } from '../application-services/state.service';
import { of } from 'rxjs';
import { NotifyDetachedWindowService } from './notify-detached-window.service';
import { MultiWindowModule, MultiWindowService } from 'ngx-multi-window';

describe('NotifyDetachedWindowService', () => {
  let stateServiceStub = <any>{
    selectedDrawing$: of(),
  }

  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [MultiWindowModule],
      providers: [
        NotifyDetachedWindowService,
        { provide: StateService, useFactory: () => stateServiceStub },
        { privide: MultiWindowService, useFactory: () => MultiWindowService }
      ],
    })
  );

  it('should be created', () => {
    const service: NotifyDetachedWindowService = TestBed.inject(NotifyDetachedWindowService);
    expect(service).toBeTruthy();
  });

  it('should assign selectedDrawing$ to activeDrawing ', () => {
    const stateService = TestBed.inject(StateService);
    stateService.selectedDrawing$ = of(<any>{ id: 'test' });
    const service = TestBed.inject(NotifyDetachedWindowService);
    stateService.selectedDrawing$.subscribe(data => {
      expect(service.activeDrawing).toEqual(data);
    })

  })
  it('should call getKnownWindows on notifyDetachedWindows ', () => {
    const multiWindowService = TestBed.inject(MultiWindowService);
    const windows = [{
      heartbeat: 1652242443509,
      id: "h61y4r1zgorse",
      name: "AppWindow h61y4r1zgorse",
      self: false,
      stalled: false
    }]
    spyOn(multiWindowService, "getKnownWindows").and.returnValue((windows))
    spyOn(multiWindowService, "sendMessage")
    const service = TestBed.inject(NotifyDetachedWindowService);
    service.notifyDetachedWindows();
    expect(multiWindowService.getKnownWindows).toHaveBeenCalled();
  })
  
  describe('ngOnDestroy', () => {
    it('should unsubscribe from any observables', () => {
      const service = TestBed.inject(NotifyDetachedWindowService);
      spyOn(service.unsubscribe, "next");

      service.ngOnDestroy();

      expect(service.unsubscribe.next).toHaveBeenCalledTimes(1);
    });
  });
});
