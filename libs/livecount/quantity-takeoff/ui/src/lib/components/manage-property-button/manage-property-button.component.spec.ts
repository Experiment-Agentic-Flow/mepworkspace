import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ManagePropertyButtonComponent } from './manage-property-button.component';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('ManagePropertyButtonComponent', () => {
  let component: ManagePropertyButtonComponent;
  let fixture: ComponentFixture<ManagePropertyButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ManagePropertyButtonComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ManagePropertyButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show Property Column Options Popup on button click', () => {
    expect(component.showManagePropertyModal).toBeFalsy();

    component.showManagePropertyPopup();
    expect(component.showManagePropertyModal).toBeTruthy();
  });

  it('should close the property column options modal on cancel', () => {
    expect(component.showManagePropertyModal).toBeFalsy();
    component.showManagePropertyModal = true;
    let panelCloseSpy = jest.spyOn(component.managePropertyPopupClosed, 'emit');

    component.hideManagePropertyPopup();
    expect(component.showManagePropertyModal).toBeFalsy();
    expect(panelCloseSpy).toHaveBeenCalled();
  });

  it('should close popup and emit column configuration when changes are applied', () => {
    let applyChangesSpy = jest.spyOn(component.columnConfigApplied, 'emit');
    component.applyAndClosePropertyPopup({ activeList: [{id:'itemType', name:'Item Type'}] });

    expect(applyChangesSpy).toHaveBeenCalledWith({ activeList: [{id:'itemType', name:'Item Type'}] });
    expect(component.showManagePropertyModal).toBeFalsy();
  });
});
