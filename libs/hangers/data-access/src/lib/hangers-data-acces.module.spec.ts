import { async, TestBed } from '@angular/core/testing';
import { HangersDataAccesModule } from './hangers-data-acces.module';

describe('HangersDataAccesModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HangersDataAccesModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(HangersDataAccesModule).toBeDefined();
  });
});
