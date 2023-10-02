import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SwitchWithLabelVComponent } from './switch-with-label-v.component';
import { DxSwitchModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, Component, Input } from '@angular/core';

@Component({ selector: 'modus-switch', template: '' })
  export class ModusTabsComponentStub {
  @Input() label: string;
}
describe('SwitchWithLabelVComponent', () => {
  let component: SwitchWithLabelVComponent;
  let fixture: ComponentFixture<SwitchWithLabelVComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SwitchWithLabelVComponent],
      imports: [DxSwitchModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],

    }).compileComponents();

    fixture = TestBed.createComponent(SwitchWithLabelVComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should switch and change the value', () => {
    component.switchClick({ detail: true });
    expect(component.value).toBeTruthy();
  });
});
