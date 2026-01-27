import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BasePopupComponent } from './base-popup.component';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { BasePopupConfig } from '@hcworkspace/sxmobile/shared/model';
import { DxPopupModule } from 'devextreme-angular';

const popupConfigMock: BasePopupConfig = {
  class: 'mocked-class',
  width: '200',
  height: '100',
  popupPosition: {
    my: 'right bottom',
    at: 'right bottom',
  },
};

describe('BasePopupComponent', () => {
  let component: BasePopupComponent;
  let fixture: ComponentFixture<BasePopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BasePopupComponent],
      imports: [DxPopupModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(BasePopupComponent);
    component = fixture.componentInstance;
    component.popupConfig = popupConfigMock;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit closePopup event when onPopupHidden is called', () => {
    jest.spyOn(component.closePopup, 'emit');
    component.onPopupHidden();
    expect(component.closePopup.emit).toHaveBeenCalled();
  });

  it('should return false when clicking inside the exception element', () => {
    const mockElement = document.createElement('div');
    mockElement.classList.add('dx-toast-custom');
    document.body.appendChild(mockElement);

    const event = new MouseEvent('click', { bubbles: true });
    Object.defineProperty(event, 'target', { value: mockElement, writable: false });

    jest.spyOn(document, 'querySelector').mockReturnValue(mockElement);

    expect(component.onOutsideClick(event)).toBe(false);

    document.body.removeChild(mockElement);
  });

  it('should return false when the spinner class is visible in the DOM', () => {
    const spinner = document.createElement('div');
    spinner.classList.add('mep-spinner-background');
    document.body.appendChild(spinner);
    (spinner as HTMLElement).style.display = 'block';

    const result = component.onOutsideClick(new MouseEvent('click'));

    expect(result).toBe(false);
    document.body.removeChild(spinner);
  })

  it('should return true when clicking outside the exception element', () => {
    const event = new MouseEvent('click', { bubbles: true });

    jest.spyOn(document, 'querySelector').mockReturnValue(null);

    expect(component.onOutsideClick(event)).toBe(true);
  });

  it('should return true when clicking outside the toast message', () => {
    const mockElement = document.createElement('div');
    mockElement.classList.add('dx-toast-custom');
    document.body.appendChild(mockElement);

    const outsideElement = document.createElement('div');
    document.body.appendChild(outsideElement);

    const event = new MouseEvent('click', { bubbles: true });

    jest.spyOn(document, 'querySelector').mockReturnValue(mockElement);

    expect(component.onOutsideClick(event)).toBe(true);

    document.body.removeChild(mockElement);
    document.body.removeChild(outsideElement);
  });
});
