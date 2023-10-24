import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { BackendService } from './backend.service';

describe('BackendService', () => {
  let service: BackendService;
  
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [BackendService],
    });
    service = TestBed.inject(BackendService);
  });



  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should send dialog/apply-equipment-details as routing', () => {
    service.sendPopupRouting('Apply Equipment Details');
    expect(service.popupRoutingValue).toEqual('dialog/create-system-dialog');
  })
    it('should not set the popupRoutingValue', () => {
        service.sendPopupRouting('unknown-Key');
        expect(service.popupRoutingValue).toEqual('');
   
  })

})
