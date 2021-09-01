import { MockService } from 'ng-mocks';
import { TestBed } from '@angular/core/testing';
import { StateService } from '../../application-services/state.service';
import { AttachmentsComponent } from './attachments.component';
import { of } from 'rxjs';
import { AttachmentsConfig } from '../../config/attachments.config';

describe('AttachmentsComponent', () => {
  beforeEach(() => {
    const attachmentsConfigStub: AttachmentsConfig = {
      trimbleConnectEnvironment: 'stage',
    };

    TestBed.configureTestingModule({
      declarations: [AttachmentsComponent],
      providers: [
        {
          provide: StateService,
          useFactory: () => MockService(StateService, { accessToken$: of('testToken'), clearSelectedEstimate() {} }),
        },
        { provide: AttachmentsConfig, useFactory: () => attachmentsConfigStub },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const config = TestBed.inject(AttachmentsConfig);
    config.trimbleConnectEnvironment = 'prod'

    const fixture = TestBed.createComponent(AttachmentsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should clear currently selected estimate if any', () => {
    const fixture = TestBed.createComponent(AttachmentsComponent);
    const stateService = TestBed.inject(StateService);

    const clearSelectedEstimateSpy = spyOn(stateService, 'clearSelectedEstimate');

    fixture.detectChanges();

    expect(clearSelectedEstimateSpy).toHaveBeenCalled();
  });

  it('OnDestroy should call destroyListeners for embedded FMS', () => {
    const fixture = TestBed.createComponent(AttachmentsComponent);
    const component = fixture.componentInstance;
    const removeSpy = spyOn(window, 'removeEventListener');

    fixture.detectChanges();
    component.ngOnDestroy();

    expect(removeSpy).toHaveBeenCalled();
  });
});
