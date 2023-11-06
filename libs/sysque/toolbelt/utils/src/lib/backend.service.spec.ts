import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { BackendService } from './backend.service';
import { DotNetRequestMessageService } from '@mep/web-browser-bridge';

describe('BackendService', () => {
  let service: BackendService;
  let dotNetRequestMessageService: DotNetRequestMessageService;
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [BackendService],
    });
    service = TestBed.inject(BackendService);
    dotNetRequestMessageService = TestBed.inject(DotNetRequestMessageService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should send dialog/apply-equipment-details as routing', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.sendPopupRouting('Apply Equipment Details');
    expect(service.popupRoutingValue).toEqual('dialog/create-system-dialog');
    expect(spy).toHaveBeenCalledWith('OnToolBeltItemClick', ['dialog/create-system-dialog']);
  });
  it('should not set the popupRoutingValue', () => {
    service.sendPopupRouting('unknown-Key');
    expect(service.popupRoutingValue).toEqual('');
  });

  it('should send close popup notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.sendClosePopupAction();
    expect(spy).toHaveBeenCalledWith('OnClosePopupAction');
  });
});
