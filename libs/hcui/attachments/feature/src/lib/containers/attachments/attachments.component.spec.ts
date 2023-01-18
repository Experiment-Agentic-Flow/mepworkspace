import { MockService } from 'ng-mocks';
import { TestBed } from '@angular/core/testing';
import { StateService } from '../../application-services/state.service';
import { AttachmentsComponent } from './attachments.component';
import { of } from 'rxjs';
import { AttachmentsConfig } from '../../config/attachments.config';
import * as EmbedAPI from 'trimble-connect-workspace-api';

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
        { provide: EmbedAPI, useFactory: () => MockService(EmbedAPI) },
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

  [null, undefined, {}, { data: undefined }, { data: { action: 'TEST_EVENT' } }].forEach((event) => {
    it('should not open a new tab if fms event is not file.selected', () => {
      const fixture = TestBed.createComponent(AttachmentsComponent);
      const component = fixture.componentInstance;
      const openSpy = spyOn(window, 'open');
      fixture.detectChanges();

      component.messageController(event);

      expect(openSpy).not.toHaveBeenCalled();
    });
  });

  it('should  open a new tab if fms event is file.selected', () => {
    const fixture = TestBed.createComponent(AttachmentsComponent);
    const component = fixture.componentInstance;
    const openSpy = spyOn(window, 'open');
    fixture.detectChanges();

    component.messageController({ action: 'file.selected', data: [{ link: 'testUrl' }] });

    expect(openSpy).toHaveBeenCalledWith('testUrl', '_blank');
  });

  // it('should use TrimbleConnect API functions', () => {
  //   const config = TestBed.inject(AttachmentsConfig);
  //   config.trimbleConnectEnvironment = 'prod';

  //   const fixture = TestBed.createComponent(AttachmentsComponent);
  //   const component = fixture.componentInstance;

  //   const funcSpy = jasmine.createSpy('myFunc').and.returnValue(Promise);
  //   spyOnProperty(EmbedAPI.expose, ).and.returnValue(funcSpy);

  //   const spy = spyOn(EmbedAPI, 'connect');

  //   fixture.detectChanges();
  //   expect(EmbedAPI.embed).toHaveBeenCalled();
  // });

});
