import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AutoAlignCompleteToastComponent } from './auto-align-complete-toast.component';

describe('AutoAlignCompleteToastComponent', () => {
  let component: AutoAlignCompleteToastComponent;
  let fixture: ComponentFixture<AutoAlignCompleteToastComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AutoAlignCompleteToastComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AutoAlignCompleteToastComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
