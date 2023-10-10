import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DetachPrimaryDrawingButtonComponent } from './detach-primary-drawing-button.component';

describe('DetachPrimaryDrawingButtonComponent', () => {
  let component: DetachPrimaryDrawingButtonComponent;
  let fixture: ComponentFixture<DetachPrimaryDrawingButtonComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [DetachPrimaryDrawingButtonComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DetachPrimaryDrawingButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
