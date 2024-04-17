import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';


describe('hasAnnotationsCellTemplateComponent', () => {
  let component: ShowHidePreviousVersionsCellTemplateComponent;
  let fixture: ComponentFixture<ShowHidePreviousVersionsCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ShowHidePreviousVersionsCellTemplateComponent, DxTemplateTestDoubleDirective],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ShowHidePreviousVersionsCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
