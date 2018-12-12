import { TestBed, inject } from '@angular/core/testing';

import { ScalesService } from './scales.service';
import { DrawingsConfig } from '../config/drawings.config';
import { HttpClientTestingModule } from '@angular/common/http/testing';

<<<<<<< HEAD
// describe('ScalesService', () => {
//   beforeEach(() => {
//     TestBed.configureTestingModule({
//       providers: [ScalesService]
//     });
//   });
=======
describe('ScalesService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports:[HttpClientTestingModule],
      providers: [ScalesService,
        {provide: DrawingsConfig, useValue: {}}]
    });
  });
>>>>>>> HON-546

//   it('should be created', inject([ScalesService], (service: ScalesService) => {
//     expect(service).toBeTruthy();
//   }));
// });
