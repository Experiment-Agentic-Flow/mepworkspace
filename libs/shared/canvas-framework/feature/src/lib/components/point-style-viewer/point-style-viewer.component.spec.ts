import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PointStyleViewerComponent } from './point-style-viewer.component';

describe('PointStyleViewerComponent', () => {
  let component: PointStyleViewerComponent;
  let fixture: ComponentFixture<PointStyleViewerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PointStyleViewerComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PointStyleViewerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
