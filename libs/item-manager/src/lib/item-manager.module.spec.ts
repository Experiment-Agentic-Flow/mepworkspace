import { async, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ItemManagerModule } from './item-manager.module';

describe('ItemManagerModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ItemManagerModule, TranslocoTestingModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ItemManagerModule).toBeDefined();
  });
});
