import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DrawingsCanvasBaseComponent } from './drawings-canvas-base.component';

describe('DrawingsCanvasBaseComponent', () => {
  let component: DrawingsCanvasBaseComponent;
  let fixture: ComponentFixture<DrawingsCanvasBaseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DrawingsCanvasBaseComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingsCanvasBaseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
