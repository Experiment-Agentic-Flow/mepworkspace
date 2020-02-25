import { async, TestBed } from '@angular/core/testing';
import { ItemManagerModule } from './item-manager.module';

describe('ItemManagerModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ItemManagerModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ItemManagerModule).toBeDefined();
  });
});
