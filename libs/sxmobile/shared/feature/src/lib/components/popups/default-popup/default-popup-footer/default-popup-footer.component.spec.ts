import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DefaultPopupFooterComponent } from './default-popup-footer.component';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('DefaultPopupFooterComponent', () => {
  let component: DefaultPopupFooterComponent;
  let fixture: ComponentFixture<DefaultPopupFooterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DefaultPopupFooterComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(DefaultPopupFooterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit primaryButtonClick event when onPrimaryButtonClick is called', () => {
    jest.spyOn(component.primaryButtonClick, 'emit');
    component.onPrimaryButtonClick();
    expect(component.primaryButtonClick.emit).toHaveBeenCalled();
  });

  it('should emit secondaryButtonClick event when onSecondaryButtonClick is called', () => {
    jest.spyOn(component.secondaryButtonClick, 'emit');
    component.onSecondaryButtonClick();
    expect(component.secondaryButtonClick.emit).toHaveBeenCalled();
  });
});
