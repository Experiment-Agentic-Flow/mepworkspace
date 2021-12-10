import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AnnotationPointTextComponent } from './annotation-point-text.component';

describe('AnnotationPointTextComponent', () => {
  let component: AnnotationPointTextComponent;
  let fixture: ComponentFixture<AnnotationPointTextComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AnnotationPointTextComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AnnotationPointTextComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
