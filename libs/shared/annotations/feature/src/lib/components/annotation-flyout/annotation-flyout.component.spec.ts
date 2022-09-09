import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AnnotationFlyoutComponent } from './annotation-flyout.component';

describe('AnnotationFlyoutComponent', () => {
  let component: AnnotationFlyoutComponent;
  let fixture: ComponentFixture<AnnotationFlyoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AnnotationFlyoutComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AnnotationFlyoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
