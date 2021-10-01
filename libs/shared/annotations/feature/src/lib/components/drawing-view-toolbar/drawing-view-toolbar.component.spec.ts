import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DrawingViewToolbarComponent } from './drawing-view-toolbar.component';

describe('DrawingViewToolbarComponent', () => {
  let component: DrawingViewToolbarComponent;
  let fixture: ComponentFixture<DrawingViewToolbarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DrawingViewToolbarComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DrawingViewToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
