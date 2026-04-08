import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Country, Currency, COUNTRIES, Manufacturer } from '@hcworkspace/building-materials/file-processing/model';
import { UploadedFileMetadataComponent } from './uploaded-file-metadata.component';

describe('UploadedFileMetadataComponent', () => {
  let component: UploadedFileMetadataComponent;
  let fixture: ComponentFixture<UploadedFileMetadataComponent>;

  const makeAutocompleteEvent = (value: string, label = value): CustomEvent =>
    new CustomEvent('select', { detail: { value, label, visibleInMenu: true } });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UploadedFileMetadataComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(UploadedFileMetadataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('initial state', () => {
    it('should initialise countryItems from COUNTRIES', () => {
      expect(component.countryItems.length).toBe(COUNTRIES.length);
      expect(component.countryItems[0]).toMatchObject({ label: 'US', value: 'US', checkbox: true });
    });

    it('should initialise currencyItems from COUNTRIES', () => {
      expect(component.currencyItems.length).toBe(COUNTRIES.length);
      expect(component.currencyItems[0]).toMatchObject({ label: 'USD', value: 'USD' });
    });

    it('should have an invalid form on creation', () => {
      expect(component.uploadFileMetadataForm.valid).toBe(false);
    });
  });

  describe('manufacturerItems()', () => {
    it('should return empty array when no manufacturers input is provided', () => {
      expect(component.manufacturerItems()).toEqual([]);
    });

    it('should map manufacturers to autocomplete items', () => {
      const manufacturers: Manufacturer[] = [
        { id: '1', name: 'Acme' },
        { id: '2', name: 'Beta' },
      ];
      fixture.componentRef.setInput('manufacturers', manufacturers);
      fixture.detectChanges();

      expect(component.manufacturerItems()).toEqual([
        { label: 'Acme', value: '1', visibleInMenu: true },
        { label: 'Beta', value: '2', visibleInMenu: true },
      ]);
    });
  });

  describe('onManufacturerSelect()', () => {
    it('should set manufacturerId control value and mark it dirty', () => {
      const event = makeAutocompleteEvent('manufacturer-id', 'Acme');

      component.onManufacturerSelect(event as any);

      expect(component.uploadFileMetadataForm.controls.manufacturerId.value).toBe('manufacturer-id');
      expect(component.uploadFileMetadataForm.controls.manufacturerId.dirty).toBe(true);
    });
  });

  describe('onManufacturerSearch()', () => {
    it('should not emit when search value length is less than 2', () => {
      const emitSpy = jest.spyOn(component.manufacturerSearch, 'emit');
      const event = new CustomEvent('search', { detail: { target: { value: 'a' } } });

      component.onManufacturerSearch(event as any);

      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should emit and set loading when search value length is 2 or more', () => {
      const emitSpy = jest.spyOn(component.manufacturerSearch, 'emit');
      const event = new CustomEvent('search', { detail: { target: { value: 'ac' } } });

      component.onManufacturerSearch(event as any);

      expect(emitSpy).toHaveBeenCalledWith('ac');
      expect(component.manufacturersLoading()).toBe(true);
    });

    it('should handle missing detail gracefully', () => {
      const emitSpy = jest.spyOn(component.manufacturerSearch, 'emit');
      const event = new CustomEvent('search', { detail: null });

      component.onManufacturerSearch(event as any);

      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  describe('onManufacturerClear()', () => {
    it('should reset manufacturerId control to null and mark it dirty', () => {
      component.uploadFileMetadataForm.controls.manufacturerId.setValue('some-id');

      component.onManufacturerClear();

      expect(component.uploadFileMetadataForm.controls.manufacturerId.value).toBeNull();
      expect(component.uploadFileMetadataForm.controls.manufacturerId.dirty).toBe(true);
    });
  });

  describe('onCountrySelect()', () => {
    it('should add country to the list when not already selected', () => {
      const event = makeAutocompleteEvent(Country.US);

      component.onCountrySelect(event as any);

      expect(component.uploadFileMetadataForm.controls.countries.value).toContain(Country.US);
    });

    it('should remove country from the list when already selected', () => {
      component.uploadFileMetadataForm.controls.countries.setValue([Country.US]);
      const event = makeAutocompleteEvent(Country.US);

      component.onCountrySelect(event as any);

      expect(component.uploadFileMetadataForm.controls.countries.value).not.toContain(Country.US);
    });
  });

  describe('onCountryChipRemove()', () => {
    it('should remove the country from the list after a tick', fakeAsync(() => {
      component.uploadFileMetadataForm.controls.countries.setValue([Country.US, Country.Canada]);
      const event = makeAutocompleteEvent(Country.US);

      component.onCountryChipRemove(event as any);
      tick(0);

      expect(component.uploadFileMetadataForm.controls.countries.value).toEqual([Country.Canada]);
    }));
  });

  describe('updateCountrySelection()', () => {
    it('should set countries control value, mark it dirty', () => {
      component.updateCountrySelection([Country.US]);

      expect(component.uploadFileMetadataForm.controls.countries.value).toEqual([Country.US]);
      expect(component.uploadFileMetadataForm.controls.countries.dirty).toBe(true);
    });
  });

  describe('setPreselectedCurrency()', () => {
    it('should not set currency when hasPricing is false', () => {
      component.uploadFileMetadataForm.controls.hasPricing.setValue(false);
      component.uploadFileMetadataForm.controls.countries.setValue([Country.US]);

      component.setPreselectedCurrency();

      expect(component.uploadFileMetadataForm.controls.currency.value).toBeNull();
    });

    it('should set USD when hasPricing is true and US is selected', () => {
      component.uploadFileMetadataForm.controls.hasPricing.setValue(true);
      component.uploadFileMetadataForm.controls.countries.setValue([Country.US]);

      component.setPreselectedCurrency();

      expect(component.uploadFileMetadataForm.controls.currency.value).toBe(Currency.USD);
    });

    it('should set CAD when hasPricing is true and only Canada is selected', () => {
      component.uploadFileMetadataForm.controls.hasPricing.setValue(true);
      component.uploadFileMetadataForm.controls.countries.setValue([Country.Canada]);

      component.setPreselectedCurrency();

      expect(component.uploadFileMetadataForm.controls.currency.value).toBe(Currency.CAD);
    });

    it('should not set currency when hasPricing is true but no matching country', () => {
      component.uploadFileMetadataForm.controls.hasPricing.setValue(true);
      component.uploadFileMetadataForm.controls.countries.setValue([]);

      component.setPreselectedCurrency();

      expect(component.uploadFileMetadataForm.controls.currency.value).toBeNull();
    });
  });

  describe('validatorsUpdate()', () => {
    it('should make priceEffectiveAt and currency required when hasPricing is true', () => {
      component.uploadFileMetadataForm.controls.hasPricing.setValue(true);

      component.validatorsUpdate();

      expect(component.uploadFileMetadataForm.controls.priceEffectiveAt.errors).toMatchObject({ required: true });
      expect(component.uploadFileMetadataForm.controls.currency.errors).toMatchObject({ required: true });
    });

    it('should clear validators for priceEffectiveAt and currency when hasPricing is false', () => {
      component.uploadFileMetadataForm.controls.hasPricing.setValue(true);
      component.validatorsUpdate();

      component.uploadFileMetadataForm.controls.hasPricing.setValue(false);
      component.validatorsUpdate();

      expect(component.uploadFileMetadataForm.controls.priceEffectiveAt.errors).toBeNull();
      expect(component.uploadFileMetadataForm.controls.currency.errors).toBeNull();
    });
  });

  describe('onHasPricingChange()', () => {
    it('should set hasPricing to true and mark it dirty', () => {
      component.onHasPricingChange(true);

      expect(component.uploadFileMetadataForm.controls.hasPricing.value).toBe(true);
      expect(component.uploadFileMetadataForm.controls.hasPricing.dirty).toBe(true);
    });

    it('should set hasPricing to false and clear validators', () => {
      component.onHasPricingChange(true);
      component.onHasPricingChange(false);

      expect(component.uploadFileMetadataForm.controls.hasPricing.value).toBe(false);
      expect(component.uploadFileMetadataForm.controls.priceEffectiveAt.errors).toBeNull();
    });

    it('should trigger currency presetting when hasPricing true and US is selected', () => {
      component.uploadFileMetadataForm.controls.countries.setValue([Country.US]);

      component.onHasPricingChange(true);

      expect(component.uploadFileMetadataForm.controls.currency.value).toBe(Currency.USD);
    });
  });

  describe('onPriceEffectiveAtChange()', () => {
    it('should set priceEffectiveAt value and mark it dirty', () => {
      const event = new CustomEvent('inputChange', { detail: { target: { value: '01/15/2026' } } });

      component.onPriceEffectiveAtChange(event as any);

      expect(component.uploadFileMetadataForm.controls.priceEffectiveAt.value).toBe('01/15/2026');
      expect(component.uploadFileMetadataForm.controls.priceEffectiveAt.dirty).toBe(true);
    });
  });

  describe('onCurrencySelect()', () => {
    it('should set currency control value and mark it dirty', () => {
      const event = makeAutocompleteEvent(Currency.USD);

      component.onCurrencySelect(event as any);

      expect(component.uploadFileMetadataForm.controls.currency.value).toBe(Currency.USD);
      expect(component.uploadFileMetadataForm.controls.currency.dirty).toBe(true);
    });
  });

  describe('onCurrencyClear()', () => {
    it('should reset currency control to null and mark it dirty', () => {
      component.uploadFileMetadataForm.controls.currency.setValue(Currency.USD);

      component.onCurrencyClear();

      expect(component.uploadFileMetadataForm.controls.currency.value).toBeNull();
      expect(component.uploadFileMetadataForm.controls.currency.dirty).toBe(true);
    });
  });

  describe('currencyValue()', () => {
    it('should reflect changes to the currency form control', () => {
      component.uploadFileMetadataForm.controls.currency.setValue(Currency.CAD);

      expect(component.currencyValue()).toBe(Currency.CAD);
    });
  });
});
