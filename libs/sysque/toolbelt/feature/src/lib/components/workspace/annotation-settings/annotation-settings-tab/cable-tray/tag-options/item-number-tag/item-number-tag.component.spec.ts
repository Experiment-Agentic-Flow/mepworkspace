import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ItemNumberTagComponent } from './item-number-tag.component';

describe('ItemNumberTagComponent', () => {
  let component: ItemNumberTagComponent;
  let fixture: ComponentFixture<ItemNumberTagComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ItemNumberTagComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ItemNumberTagComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
