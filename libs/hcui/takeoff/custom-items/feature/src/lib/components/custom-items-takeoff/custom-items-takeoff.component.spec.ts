import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomItemsTakeoffComponent } from './custom-items-takeoff.component';

describe('CustomItemsTakeoffComponent', () => {
  let component: CustomItemsTakeoffComponent;
  let fixture: ComponentFixture<CustomItemsTakeoffComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CustomItemsTakeoffComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomItemsTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
