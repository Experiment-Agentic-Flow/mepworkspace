import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { validateDevExtremeLicense } from 'devextreme-validator';
import { UpdatePricesComponent } from './update-prices.component';
import { By } from '@angular/platform-browser';

validateDevExtremeLicense();

describe('UpdatePricesComponent', () => {
  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [
        UpdatePricesComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DxPopupModule,
        FormsModule,
      ],
    }).compileComponents();
  });

  const initComponent = () => {
    const fixture = TestBed.createComponent(UpdatePricesComponent);
    fixture.detectChanges();
    return { fixture, component: fixture.componentInstance };
  };

  it('should create', () => {
    const { component } = initComponent();
    expect(component).toBeTruthy();
  });

  describe('initial state', () => {
    it('should have updatePricesChecked set to false', () => {
      const { component } = initComponent();
      expect(component.updatePricesChecked).toBeFalse();
    });

    it('should have overwritePricesChecked set to false', () => {
      const { component } = initComponent();
      expect(component.overwritePricesChecked).toBeFalse();
    });

    it('should have overwritePrices checkbox disabled', fakeAsync(() => {
      const { fixture } = initComponent();
      tick();
      const overwritePricesCheckbox = fixture.debugElement.query(
        By.css(`[data-test-checkbox='overwrite-prices']`)
      ).nativeElement;
      expect(overwritePricesCheckbox.disabled).toBeTrue();
    }));
  });

  describe('checkbox interactions', () => {
    it('should enable overwritePrices checkbox when update prices checkbox is checked', () => {
      const { fixture, component } = initComponent();
      component.updatePricesChecked = true;
      fixture.detectChanges();

      const overwritePricesCheckbox = fixture.debugElement.query(
        By.css(`[data-test-checkbox='overwrite-prices']`)
      ).nativeElement;
      expect(overwritePricesCheckbox.disabled).toBeFalse();
    });

    it('should disable and uncheck overwritePrices checkbox when update prices checkbox is unchecked', fakeAsync(() => {
      const { fixture, component } = initComponent();
      component.updatePricesChecked = false;
      component.overwritePricesChecked = true;
      fixture.detectChanges();

      component.updatePricesChecked = false;
      fixture.detectChanges();
      tick();

      const overwritePricesCheckbox = fixture.debugElement.query(
        By.css(`[data-test-checkbox='overwrite-prices']`)
      ).nativeElement;
      expect(component.overwritePricesChecked).toBeFalse();
      expect(overwritePricesCheckbox.disabled).toBeTrue();
    }));
  });

  describe('Cancel button', () => {
    it('should emit closed event', () => {
      const { component } = initComponent();
      const closedSpy = jest.spyOn(component.closed, 'emit');

      component.onCancelClick();

      expect(closedSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('Update button', () => {
    it('should update button be disabled if update prices is unchecked', () => {
      const { fixture, component } = initComponent();
      component.updatePricesChecked = false;
      fixture.detectChanges();

      const updateButton = fixture.debugElement.query(By.css(`[data-test-button='update']`)).nativeElement;
      expect(updateButton.disabled).toBeTrue();
    });

    it('should emit confirmed with updatePrices and overwritePrices correct values', () => {
      const { component } = initComponent();
      const confirmedSpy = jest.spyOn(component.confirmed, 'emit');
      component.updatePricesChecked = true;
      component.overwritePricesChecked = true;

      component.onUpdateClick();

      expect(confirmedSpy).toHaveBeenCalledWith({ updatePrices: true, overwritePrices: true });
    });
  });
});
