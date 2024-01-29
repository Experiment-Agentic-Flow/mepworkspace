import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueDropdownOptionsLineComponent } from './sysque-dropdown-options-line.component';
import { every } from 'rxjs';

describe('SysqueDropdownOptionsLineComponent', () => {
  let component: SysqueDropdownOptionsLineComponent;
  let fixture: ComponentFixture<SysqueDropdownOptionsLineComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueDropdownOptionsLineComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysqueDropdownOptionsLineComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit onValueChanged event when the value is changed', () => {
    jest.spyOn(component.valueChanged, 'emit');
    component.onValueChanged("test");
    expect(component.valueChanged.emit).toHaveBeenCalledWith("test");
  });
});
