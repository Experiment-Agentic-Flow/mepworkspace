import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffItemGridComponent } from './takeoff-item-grid.component';

describe('TakeoffItemGridComponent', () => {
  let component: TakeoffItemGridComponent;
  let fixture: ComponentFixture<TakeoffItemGridComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [TakeoffItemGridComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(TakeoffItemGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
