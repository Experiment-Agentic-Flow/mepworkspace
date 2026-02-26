import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DefaultPopupTitleComponent } from './default-popup-title.component';
import { PopupControlService } from '../../../../services/popup-control.service';
import { PopupTypes } from '../../../../enums/popup-types.enum';
import { ElementRef, provideZoneChangeDetection } from '@angular/core';

const mockOffsetHeight = 100;

describe('DefaultPopupTitleComponent', () => {
  let component: DefaultPopupTitleComponent;
  let fixture: ComponentFixture<DefaultPopupTitleComponent>;
  let popupService: PopupControlService;

  const mockPopupControlService = {
    switchPopup: jest.fn(),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DefaultPopupTitleComponent],
      providers: [{ provide: PopupControlService, useValue: mockPopupControlService },
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DefaultPopupTitleComponent);
    component = fixture.componentInstance;
    component.titleText = new ElementRef({ nativeElement: { offsetHeight: mockOffsetHeight } });
    popupService = TestBed.inject(PopupControlService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit expandChange event when expandPopup is called with true value', () => {
    jest.spyOn(component.expandChange, 'emit');
    component.expandPopup(true);
    expect(component.expandChange.emit).toHaveBeenCalledWith(true);
  });

  it('should call closePopup', () => {
    component.type = PopupTypes.Project;
    component.closePopup();
    expect(popupService.switchPopup).toHaveBeenCalledWith(false, PopupTypes.Project);
  });
});
