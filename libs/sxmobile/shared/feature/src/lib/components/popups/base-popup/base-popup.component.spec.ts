import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BasePopupComponent } from './base-popup.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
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
    }).compileComponents();

    fixture = TestBed.createComponent(BasePopupComponent);
    component = fixture.componentInstance;
    component.popupConfig = popupConfigMock;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit closePopup event when onPopupHidden is called', () => {
    jest.spyOn(component.closePopup, 'emit');
    component.onPopupHidden();
    expect(component.closePopup.emit).toHaveBeenCalled();
  });
});
