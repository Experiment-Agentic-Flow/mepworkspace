import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CellValidationComponent } from './cell-validation.component';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';

describe('CellValidationComponent', () => {
  let component: CellValidationComponent;
  let fixture: ComponentFixture<CellValidationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CellValidationComponent, DxTemplateTestDoubleDirective],
    }).compileComponents();

    fixture = TestBed.createComponent(CellValidationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
