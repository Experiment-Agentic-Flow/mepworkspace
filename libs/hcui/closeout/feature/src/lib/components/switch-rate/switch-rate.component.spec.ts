import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { SwitchRateComponent } from './switch-rate.component';

describe('SwitchRateComponent', () => {
  let component: SwitchRateComponent;
  let fixture: ComponentFixture<SwitchRateComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [SwitchRateComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SwitchRateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('onCancel() should emit', () => {
    const emitSpy = jest.spyOn(component.cancelSwitch, 'emit');
    component.onCancel(null);
    expect(emitSpy).toHaveBeenCalled();
  });

  it('onSwitch() should emit', () => {
    const emitSpy = jest.spyOn(component.switchRate, 'emit');
    component.onSwitch(null);
    expect(emitSpy).toHaveBeenCalled();
  });
});
