import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CellValidationEditTemplateComponent } from './cell-validation-edit-template.component';
import { DxTemplateTestDoubleDirective } from '@hcworkspace/shared/testing/devextreme/test-double/util';

describe('CellValidationEditTemplateComponent', () => {
  let component: CellValidationEditTemplateComponent;
  let fixture: ComponentFixture<CellValidationEditTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CellValidationEditTemplateComponent, DxTemplateTestDoubleDirective],
    }).compileComponents();

    fixture = TestBed.createComponent(CellValidationEditTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  
  it('onDataChange() should  call setValue()', () => {
    const fixture = TestBed.createComponent(CellValidationEditTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const cellInfo: any = { value: ['1', '2', '3'], data: { sizes: ['1', '2', '3'] }, setValue: () => {} };
    const setSpy = spyOn(cellInfo, 'setValue');
    component.onDataChange({value: 2}, cellInfo);

    expect(setSpy).toHaveBeenCalled();
  });
});
