import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SysQuePopupComponent } from './sysque-popup.component';
import { DxPopupModule } from 'devextreme-angular';

describe('SysQuePopupComponent', () => {
  let component: SysQuePopupComponent;
  let fixture: ComponentFixture<SysQuePopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SysQuePopupComponent],
      imports: [DxPopupModule],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SysQuePopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should have default values for properties', () => {
    expect(component.applicationTitle).toBe('');
    expect(component.componentTitle).toBe('');
    expect(component.width).toBe(500);
    expect(component.height).toBe(500);
    expect(component.visible).toBe(false);
    expect(component.dragEnabled).toBe(true);
    expect(component.hideOnOutsideClick).toBe(false);
    expect(component.showCloseButton).toBe(false);
  });

  it('should emit onHiding event when component is hidden', () => {
    const onHidingSpy = jest.spyOn(component.onHiding, 'emit');
    const dxPopup = fixture.nativeElement.querySelector('dx-popup');
    dxPopup.dispatchEvent(new Event('onHiding'));
    fixture.detectChanges();
    expect(onHidingSpy).toHaveBeenCalled();
  });

  it('should not show the close button if showCloseButton is false', () => {
    component.showCloseButton = false;
    fixture.detectChanges();
    const closeButton = fixture.debugElement.query(By.css('.close-button'));
    expect(closeButton).toBeNull();
  });
});