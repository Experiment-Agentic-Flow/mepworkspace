import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueSelectColorComponent } from './sysque-select-color.component';
import { DxSelectBoxComponent, DxSelectBoxModule, DxTextBoxModule } from 'devextreme-angular';

describe('SysqueSelectBoxComponent', () => {
  let component: SysqueSelectColorComponent;
  let fixture: ComponentFixture<SysqueSelectColorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DxSelectBoxModule, DxSelectBoxModule, DxTextBoxModule],
      declarations: [SysqueSelectColorComponent, DxSelectBoxComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(SysqueSelectColorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit', () => {
    const spy = jest.spyOn(component.valueChanged, 'emit');
    component.onValueChanged(null);
    expect(spy).lastCalledWith(null);
  });


});
