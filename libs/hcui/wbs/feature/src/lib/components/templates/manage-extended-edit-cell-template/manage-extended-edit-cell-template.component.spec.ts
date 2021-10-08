import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTemplateDirective } from 'devextreme-angular';
import { MockDirective } from 'ng-mocks';
import { ManageExtendedEditCellTemplateComponent } from './manage-extended-edit-cell-template.component';

describe('WbsExtendedEditCellTemplateComponent', () => {
  let component: ManageExtendedEditCellTemplateComponent;
  let fixture: ComponentFixture<ManageExtendedEditCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManageExtendedEditCellTemplateComponent, MockDirective(DxTemplateDirective)],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageExtendedEditCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
