import { TestBed } from '@angular/core/testing';
import { NotifyDetachedWindowService } from '@hcworkspace/shared/annotations/feature';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { of } from 'rxjs';
import { GraphicalTakeoffDataAccessStateService } from './graphical-takeoff-data-access-state.service';

describe('GraphicalTakeoffDataAccessStateService', () => {
  let service: GraphicalTakeoffDataAccessStateService;

  const mepAuthStub = {
    userId$: of('a1'),
    userName$: of('b2')
  };

  const licenseFacadeStub = <any>{
    featureFlagData$: of({ TruEst_LC_DetachedWindows: true })
  }

  const notifyService = {
    notifyDetachedWindows() {}
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: MepAuthenticateFacade, useValue: mepAuthStub },
        { provide: NotifyDetachedWindowService, useFactory:() => notifyService },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
      ]
    });
    service = TestBed.inject(GraphicalTakeoffDataAccessStateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should set value for userId$', () => {
    let result;
    service.userId$.subscribe(value => result = value);

    expect(result).toEqual('a1');
  });

  it('should set value for userName$', () => {
    let result;
    service.userName$.subscribe(value => result = value);

    expect(result).toEqual('b2');
  });
  
  it('Should call notifyDetachedWindows to notify detached window from notifyDetachedWindowService', () => {
    const subject = TestBed.inject(GraphicalTakeoffDataAccessStateService);
    subject.enableDetachedWindows$ = of(true);
    const notifyDetachedWindowService = TestBed.inject(NotifyDetachedWindowService);
   
    const notifyServiceSpy = spyOn(notifyDetachedWindowService, 'notifyDetachedWindows');
    subject.notifyDetachedWindows();

    expect(notifyServiceSpy).toHaveBeenCalled();
  });

  it('Should call not call notifyDetachedWindows when enableDetachedWindows$ is false', () => {
    const subject = TestBed.inject(GraphicalTakeoffDataAccessStateService);
    subject.enableDetachedWindows$ = of(false);
    const notifyDetachedWindowService = TestBed.inject(NotifyDetachedWindowService);
   
    const notifyServiceSpy = spyOn(notifyDetachedWindowService, 'notifyDetachedWindows');
    subject.notifyDetachedWindows();

    expect(notifyServiceSpy).not.toHaveBeenCalled();
  });

  describe('enableDetachedWindows$', () => {  
      it(`should provide true when TruEst_LC_DetachedWindows is true`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade);
        licenseFacadeStub.featureFlagData$ = of(<any>{ TruEst_LC_DetachedWindows: true })
        const subject = TestBed.inject(GraphicalTakeoffDataAccessStateService);
        subject.enableDetachedWindows$.subscribe(data=>{
          expect(data).toBeTruthy();
        })
      })   
  });
});
