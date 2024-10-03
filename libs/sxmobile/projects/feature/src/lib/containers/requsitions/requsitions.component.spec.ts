import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RequsitionsComponent } from './requsitions.component';

describe('RequsitionsComponent', () => {
  let component: RequsitionsComponent;
  let fixture: ComponentFixture<RequsitionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RequsitionsComponent]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(RequsitionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
