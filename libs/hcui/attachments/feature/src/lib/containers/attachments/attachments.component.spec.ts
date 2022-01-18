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
          useFactory: () =>
            MockService(StateService, {
              accessToken$: of('testToken'),
              connectProject$: of({ id: 'connectProjectId', name: 'connectProjectName', rootId: 'connectProjectRoot' }),
              clearSelectedEstimate() {},
            }),
        },
        { provide: AttachmentsConfig, useFactory: () => attachmentsConfigStub },
      ],
    }).compileComponents();
  });

  //we need to find a way to mock the EmbedConnect function so that we can better test the functionality it provides when we need to
  // also to increase coverage for callback methods
  it('should create', () => {
    const config = TestBed.inject(AttachmentsConfig);
    config.trimbleConnectEnvironment = 'prod';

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

  it('OnDestroy should call destroyListeners for embedded FMS and set', () => {
    const fixture = TestBed.createComponent(AttachmentsComponent);
    const component = fixture.componentInstance;
    const removeSpy = spyOn(window, 'removeEventListener');

    fixture.detectChanges();
    component.ngOnDestroy();

    expect(removeSpy).toHaveBeenCalled();
  });

  [null, undefined, {}, { data: undefined }, { data: { action: 'TEST_EVENT' } }].forEach((event) => {
    it('should not open a new tab if fms event is not TC_FILE_ITEM_CLICKED', () => {
      const fixture = TestBed.createComponent(AttachmentsComponent);
      const component = fixture.componentInstance;
      const openSpy = spyOn(window, 'open');
      fixture.detectChanges();

      component.messageController(event);

      expect(openSpy).not.toHaveBeenCalled();
    });
  });

  it('should  open a new tab if fms event is TC_FILE_ITEM_CLICKED', () => {
    const fixture = TestBed.createComponent(AttachmentsComponent);
    const component = fixture.componentInstance;
    const openSpy = spyOn(window, 'open');
    fixture.detectChanges();

    component.messageController({ data: { action: 'TC_FILE_ITEM_CLICKED', data: { link: 'testUrl' } } });

    expect(openSpy).toHaveBeenCalledWith('testUrl', '_blank');
  });
});
