import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueCheckBoxContainerComponent } from './sysque-check-box-container.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CheckBoxConfig } from '../../models/check-box-config';

describe('SysqueCheckBoxContainerComponent', () => {
  let component: SysqueCheckBoxContainerComponent;
  let fixture: ComponentFixture<SysqueCheckBoxContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysqueCheckBoxContainerComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],

    }).compileComponents();

    fixture = TestBed.createComponent(SysqueCheckBoxContainerComponent);
    component = fixture.componentInstance;
    component.data = [];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('should switch the value', () => {
    const config = CheckBoxConfig.create("test", false)
    component.onCheckBoxClicked(config);
    expect(config.checked).toBeTruthy();
  });


});
