import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiRunToastComponent } from './multi-run-toast.component';

describe('MultiRunToastComponent', () => {
  let component: MultiRunToastComponent;
  let fixture: ComponentFixture<MultiRunToastComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MultiRunToastComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MultiRunToastComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
