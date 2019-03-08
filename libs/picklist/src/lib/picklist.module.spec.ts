import { async, TestBed } from '@angular/core/testing';
import { PicklistModule } from './picklist.module';

describe('PicklistModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [PicklistModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(PicklistModule).toBeDefined();
  });
});
