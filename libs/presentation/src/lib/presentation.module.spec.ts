import { async, TestBed } from '@angular/core/testing';
import { PresentationModule } from './presentation.module';

describe('PresentationModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [PresentationModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(PresentationModule).toBeDefined();
  });
});
