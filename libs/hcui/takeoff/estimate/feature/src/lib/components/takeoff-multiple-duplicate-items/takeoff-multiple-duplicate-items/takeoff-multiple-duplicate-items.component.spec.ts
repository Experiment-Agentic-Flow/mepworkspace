import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffMultipleDuplicateItemsComponent } from './takeoff-multiple-duplicate-items.component';

describe('TakeoffMultipleDuplicateItemsComponent', () => {
  let component: TakeoffMultipleDuplicateItemsComponent;
  let fixture: ComponentFixture<TakeoffMultipleDuplicateItemsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TakeoffMultipleDuplicateItemsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TakeoffMultipleDuplicateItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
