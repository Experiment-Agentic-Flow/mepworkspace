import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageTypicalsComponent } from './manage-typicals.component';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('ManageTypicalsComponent', () => {
  let component: ManageTypicalsComponent;
  let fixture: ComponentFixture<ManageTypicalsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ManageTypicalsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManageTypicalsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('on closePopUp', () => {
    it('should set isPopUpVisible to false', () => {
      fixture = TestBed.createComponent(ManageTypicalsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.isPopUpVisible = true;

      component.closePopUp();

      expect(component.isPopUpVisible).toBeFalsy();
    });
  });

  it('onPopupHiding should reset error and close popup', () => {
    fixture = TestBed.createComponent(ManageTypicalsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    spyOn(component.closeManageTypicalsPopUp, 'emit');

    component.onPopupHiding();

    expect(component.errorKey).toBeNull();
    expect(component.closeManageTypicalsPopUp.emit).toHaveBeenCalledWith(false);
  });

  describe('ngOnChanges', () => {
    it('should set isDisabledSavebutton to false if isEditTypicals not true', () => {
      fixture = TestBed.createComponent(ManageTypicalsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.isEditTypicals = false;

      component.ngOnChanges();

      expect(component.isDisabledSaveButton).toBeFalsy();
    });

    it('should set isDisabledSavebutton to true if isEditTypicals  true', () => {
      fixture = TestBed.createComponent(ManageTypicalsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();

      component.isEditTypicals = true;

      component.ngOnChanges();

      expect(component.isDisabledSaveButton).toBeTruthy();
    });
  });
});
