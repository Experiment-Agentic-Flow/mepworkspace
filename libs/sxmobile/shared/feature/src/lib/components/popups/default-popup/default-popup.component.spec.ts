import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { DefaultPopupComponent } from './default-popup.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { PopupControlService } from '../../../services/popup-control.service';
import { PopupTypes } from '../../../enums/popup-types.enum';
import { DefaultPopupTitleComponent } from './default-popup-title/default-popup-title.component';

describe('DefaultPopupComponent', () => {
  let component: DefaultPopupComponent;
  let fixture: ComponentFixture<DefaultPopupComponent>;
  let popupService: PopupControlService;

  const mockPopupControlService = {
    switchPopup: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DefaultPopupComponent],
      providers: [{ provide: PopupControlService, useValue: mockPopupControlService }],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(DefaultPopupComponent);
    component = fixture.componentInstance;
    popupService = TestBed.inject(PopupControlService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set expand as true', () => {
    component.onExpandChange(true);
    expect(component.fullScreen).toBeTruthy();
  });

  it('should set expand as false', () => {
    component.onExpandChange(false);
    expect(component.fullScreen).toBeFalsy();
  });

  it('should call closePopup', () => {
    component.closePopup();
    expect(popupService.switchPopup).toHaveBeenCalledWith(false, PopupTypes.Default);
  });

  it('should set titleHeight correctly', fakeAsync(() => {
    component.titleComponent = {
      titleText: {
        nativeElement: {
          offsetHeight: 100,
        },
      },
    } as DefaultPopupTitleComponent;

    component.setTitleHeight();
    tick();

    expect(component.titleHeight).toBe(100);
  }));
});
