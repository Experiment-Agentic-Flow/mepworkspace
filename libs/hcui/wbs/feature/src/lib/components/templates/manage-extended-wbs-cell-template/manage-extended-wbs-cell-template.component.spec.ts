import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DxTemplateDirective } from 'devextreme-angular';
import { MockDirective } from 'ng-mocks';
import { ManageExtendedWbsCellTemplateComponent } from './manage-extended-wbs-cell-template.component';

describe('WbsExtendedWbsCellTemplateComponent', () => {
  let component: ManageExtendedWbsCellTemplateComponent;
  let fixture: ComponentFixture<ManageExtendedWbsCellTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManageExtendedWbsCellTemplateComponent, MockDirective(DxTemplateDirective)],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ManageExtendedWbsCellTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
