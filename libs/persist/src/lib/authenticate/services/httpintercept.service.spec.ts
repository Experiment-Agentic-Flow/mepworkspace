import { TestBed, inject } from '@angular/core/testing';

import { HttpinterceptService } from './httpintercept.service';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';

describe('HttpinterceptService', () => {
  beforeEach(() => {
    const storeStub = {}
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [HttpinterceptService, { provide: Store, useFactory: () => storeStub }]
    });
  });

//   it('should be created', inject([HttpinterceptService], (service: HttpinterceptService) => {
//     expect(service).toBeTruthy();
//   }));
});
