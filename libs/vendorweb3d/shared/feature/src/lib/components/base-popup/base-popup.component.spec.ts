import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { BasePopupComponent } from './base-popup.component';
import { DxPopupModule } from 'devextreme-angular';

describe('BasePopupComponent', () => {
  let component: BasePopupComponent;
  let fixture: ComponentFixture<BasePopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BasePopupComponent],
      imports: [DxPopupModule],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(BasePopupComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    document.body.style.overflow = '';
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });


  it('should initialize with default visible value', () => {
    expect(component.visible).toBe(false);
  });

  it('should emit closePopup event when close() is called', () => {
    const closePopupEmitSpy = jest.spyOn(component.closePopup, 'emit');

    component.onPopupHidden();

    expect(closePopupEmitSpy).toHaveBeenCalled();
  });

  it('should return true for enableBodyScrollCheck when popupConfig is undefined', () => {
    component.popupConfig = undefined as any;
    expect(component.enableBodyScrollCheck).toBe(true);
  });

  it('should return value of popupConfig.enableBodyScroll when popupConfig is defined', () => {
    component.popupConfig = { enableBodyScroll: false } as any;
    expect(component.enableBodyScrollCheck).toBe(false);

    component.popupConfig = { enableBodyScroll: true } as any;
    expect(component.enableBodyScrollCheck).toBe(true);
  });

  it('should return true for enableBodyScrollCheck when popupConfig.enableBodyScroll is undefined', () => {
    component.popupConfig = {} as any;
    expect(component.enableBodyScrollCheck).toBe(true);
  });
});
