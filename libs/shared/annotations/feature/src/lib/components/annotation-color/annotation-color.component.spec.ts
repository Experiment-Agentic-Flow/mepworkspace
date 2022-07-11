import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AnnotationColorComponent } from './annotation-color.component';

describe('AnnotationColorComponent', () => {
  let component: AnnotationColorComponent;
  let fixture: ComponentFixture<AnnotationColorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AnnotationColorComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AnnotationColorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
