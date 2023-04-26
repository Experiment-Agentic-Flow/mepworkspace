import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { SignalRService } from './signalr.service';

describe('BomService', () => {

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        SignalRService,
        provideMockStore(),
      ],
    });
  });

  it('should be created', () => {
    const service: SignalRService = TestBed.inject(SignalRService);
    expect(service).toBeTruthy();
  });
});