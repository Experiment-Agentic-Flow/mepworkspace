import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SplitPrimaryDrawingComponent } from './split-primary-drawing.component';

describe('SplitPrimaryDrawingComponent', () => {
  let component: SplitPrimaryDrawingComponent;
  let fixture: ComponentFixture<SplitPrimaryDrawingComponent>;

  beforeEach((() => {
    TestBed.configureTestingModule({
      declarations: [ SplitPrimaryDrawingComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SplitPrimaryDrawingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
