import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PerformanceFactoringComponent } from './performance-factoring.component';

describe('PerformanceFactoringComponent', () => {
  let component: PerformanceFactoringComponent;
  let fixture: ComponentFixture<PerformanceFactoringComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PerformanceFactoringComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PerformanceFactoringComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
