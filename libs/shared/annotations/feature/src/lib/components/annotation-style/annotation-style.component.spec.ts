import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AnnotationStyleComponent } from './annotation-style.component';

describe('AnnotationStyleComponent', () => {
  let component: AnnotationStyleComponent;
  let fixture: ComponentFixture<AnnotationStyleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AnnotationStyleComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AnnotationStyleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
