import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { MockComponent } from 'ng-mocks';
import { DrawingGridComponent } from '../../components/drawing-grid/drawing-grid.component';
import { DrawingComponent } from './drawing.component';

describe('DrawingComponent', () => {
  let component: DrawingComponent;
  let fixture: ComponentFixture<DrawingComponent>;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      declarations: [DrawingComponent, MockComponent(DrawingGridComponent)],
      imports: [],
      providers: [
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    const component = createComponent();
    expect(component).toBeTruthy();
  });
});
