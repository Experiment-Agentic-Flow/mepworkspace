import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PropertyColumnOptionsButtonComponent } from './property-column-options-button.component';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('PropertyColumnOptionsButtonComponent', () => {
  let component: PropertyColumnOptionsButtonComponent;
  let fixture: ComponentFixture<PropertyColumnOptionsButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PropertyColumnOptionsButtonComponent],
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

    fixture = TestBed.createComponent(PropertyColumnOptionsButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show Property Column Options Popup on button click', () => {
    expect(component.showPropertyColumnOptionsModal).toBeFalsy();

    component.showPropertyColumnOptionsPopup();
    expect(component.showPropertyColumnOptionsModal).toBeTruthy();
  });

  it('should close the property column options modal on cancel', () => {
    expect(component.showPropertyColumnOptionsModal).toBeFalsy();
    component.showPropertyColumnOptionsModal = true;
    let panelCloseSpy = jest.spyOn(component.propertyColumnOptionsPanelClosed, 'emit');

    component.onPropertyColumnOptionsPanelClose();
    expect(component.showPropertyColumnOptionsModal).toBeFalsy();
    expect(panelCloseSpy).toHaveBeenCalled();
  });

  it('on Apply Changes, should emit the changes done', () => {
    let applyChangesSpy = jest.spyOn(component.propertyColumnOptionsApplyChanges, 'emit');
    component.onPropertyColumnOptionsApplyChanges({ activeList: ['itemType'] });

    expect(applyChangesSpy).toHaveBeenCalledWith({ activeList: ['itemType'] });
    expect(component.showPropertyColumnOptionsModal).toBeFalsy();
  });
});
