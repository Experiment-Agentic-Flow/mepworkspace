import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';

import { ItemTypeComponent } from './item-type.component';

describe('ItemTypeComponent', () => {
  let component: ItemTypeComponent;
  let fixture: ComponentFixture<ItemTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ItemTypeComponent ],
      imports: [TranslocoTestingModule]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should default selectedItemType to count if none is provided', () => {
    component.selectedItemType = null;

    component.ngOnInit();

    expect(component.selectedItemType).toBe('count');
  });

  it('should not default selectedItemType to count if one is provided', () => {
    component.selectedItemType = 'length';

    component.ngOnInit();

    expect(component.selectedItemType).toBe('length');
  });
});
