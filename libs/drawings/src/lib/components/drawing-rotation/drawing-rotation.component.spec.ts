import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DrawingRotationComponent } from './drawing-rotation.component';

describe('DrawingRotationComponent', () => {
  let component: DrawingRotationComponent;
  let fixture: ComponentFixture<DrawingRotationComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DrawingRotationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingRotationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
