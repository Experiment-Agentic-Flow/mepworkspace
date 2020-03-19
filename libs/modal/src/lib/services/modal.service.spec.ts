import { TestBed, async } from '@angular/core/testing';
import { Store } from '@ngrx/store';
import { ModalService } from './modal.service';
import { of } from 'rxjs';

describe('ModalService', () => {

  
  beforeEach(() => TestBed.configureTestingModule({
    providers: [
      { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => { }, pipe: () => { } }) },
      ModalService
    ]
  }));

  it('should be created', () => {
    const service: ModalService = TestBed.get(ModalService);
    expect(service).toBeTruthy();
  });
});
