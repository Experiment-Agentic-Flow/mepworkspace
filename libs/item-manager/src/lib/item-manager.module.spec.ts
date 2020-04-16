import { async, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ItemManagerModule } from './item-manager.module';
import { FormsModule } from '@angular/forms';

describe('ItemManagerModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ItemManagerModule, TranslocoTestingModule, FormsModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ItemManagerModule).toBeDefined();
  });
});
