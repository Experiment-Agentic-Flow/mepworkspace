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
    service.sendPopupRouting('Apply Equipment Details', 10, 10);
    expect(service.popupRoutingValue).toEqual('dialog/create-system-dialog');
    expect(spy).toHaveBeenCalledWith('OnToolBeltItemClick', ['dialog/create-system-dialog', 10, 10]);
  });

  it('should not set the popupRoutingValue', () => {
    service.sendPopupRouting('unknown-Key', 10, 10);
    expect(service.popupRoutingValue).toEqual('');
  });

  it('should send close popup notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.sendClosePopupAction();
    expect(spy).toHaveBeenCalledWith('OnClosePopupAction');
  });

  it('should send selection exists notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.selectionExists();
    expect(spy).toHaveBeenCalledWith('SelectionExists');
  });

  it('should send change dialog dimensions notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.changeDialogDimensions(10, 10);
    expect(spy).toHaveBeenCalledWith('ChangeDialogDimensions', [10, 10]);
  });

  it('should send validate selection notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.validateSelection();
    expect(spy).toHaveBeenCalledWith('ValidateSelection');
  });

  it('should send apply button click notification', () => {
    const spy = jest.spyOn(dotNetRequestMessageService, 'sendRequest');
    service.applyButtonClick('id');
    expect(spy).toHaveBeenCalledWith('OnApplyButtonClick', ['id']);
  });

});
