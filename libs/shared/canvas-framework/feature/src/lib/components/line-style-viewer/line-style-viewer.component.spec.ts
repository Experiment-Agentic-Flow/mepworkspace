import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { LineStyleViewerComponent } from './line-style-viewer.component';

describe('LineStyleViewerComponent', () => {
  let component: LineStyleViewerComponent;
  let fixture: ComponentFixture<LineStyleViewerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LineStyleViewerComponent],
      providers: [
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(LineStyleViewerComponent);
    component = fixture.componentInstance;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });
});
