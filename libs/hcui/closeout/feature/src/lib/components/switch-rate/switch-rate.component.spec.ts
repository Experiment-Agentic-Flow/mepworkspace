import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { SwitchRateComponent } from './switch-rate.component';

describe('SwitchRateComponent', () => {
  let component: SwitchRateComponent;
  let fixture: ComponentFixture<SwitchRateComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ SwitchRateComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SwitchRateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('onCancel() should emit', ()=>{
    const emitSpy = jest.spyOn(component.cancelSwitch, 'emit');
    component.onCancel(null);
    expect(emitSpy).toHaveBeenCalled();
  });

  it('onSwitch() should emit', ()=>{
    const emitSpy = jest.spyOn(component.switchRate, 'emit');
    component.onSwitch(null);
    expect(emitSpy).toHaveBeenCalled();
  });
});
