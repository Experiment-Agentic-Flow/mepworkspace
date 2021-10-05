import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AnnotationPropertiesComponent } from './annotation-properties.component';

describe('AnnotationPropertiesComponent', () => {
  let component: AnnotationPropertiesComponent;
  let fixture: ComponentFixture<AnnotationPropertiesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AnnotationPropertiesComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AnnotationPropertiesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
