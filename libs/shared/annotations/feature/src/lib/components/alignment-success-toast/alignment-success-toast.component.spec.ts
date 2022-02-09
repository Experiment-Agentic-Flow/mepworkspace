import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlignmentSuccessToastComponent } from './auto-align-complete-toast.component';

describe('AlignmentSuccessToastComponent', () => {
  let component: AlignmentSuccessToastComponent;
  let fixture: ComponentFixture<AlignmentSuccessToastComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AlignmentSuccessToastComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AlignmentSuccessToastComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
