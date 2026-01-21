import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Input, Directive, provideZoneChangeDetection } from '@angular/core';
import { ManageExtendedWbsCellTemplateComponent } from './manage-extended-wbs-cell-template.component';

describe('ManageExtendedWbsCellTemplateComponent', () => {
  let component: ManageExtendedWbsCellTemplateComponent;
  let fixture: ComponentFixture<ManageExtendedWbsCellTemplateComponent>;

  @Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector
    selector: '[dxTemplate]',
  standalone: false
})
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManageExtendedWbsCellTemplateComponent, DxTemplateStubDirective],
      providers: [
        provideZoneChangeDetection()
      ]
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
