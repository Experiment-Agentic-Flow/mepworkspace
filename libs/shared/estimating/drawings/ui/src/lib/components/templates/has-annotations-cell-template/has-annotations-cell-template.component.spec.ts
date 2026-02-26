import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { HasAnnotationsCellTemplateComponent } from './has-annotations-cell-template.component';

describe('hasAnnotationsCellTemplateComponent', () => {
  let component: HasAnnotationsCellTemplateComponent;
  let fixture: ComponentFixture<HasAnnotationsCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HasAnnotationsCellTemplateComponent, DxTemplateTestDoubleDirective],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(HasAnnotationsCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
