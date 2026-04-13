import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BusinessRulesConfigurationStepComponent } from './business-rules-configuration-step.component';

describe('BusinessRulesConfigurationStepComponent', () => {
  let component: BusinessRulesConfigurationStepComponent;
  let fixture: ComponentFixture<BusinessRulesConfigurationStepComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BusinessRulesConfigurationStepComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BusinessRulesConfigurationStepComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create when component is initialized', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize calculations with expected mock rows when component is created', () => {
    expect(component.calculations.length).toBe(5);
    expect(component.calculations[0].targetField).toBe('GTIN');
    expect(component.calculations[2].formula).toBeNull();
  });

  it('should map gridRows from calculations when component is created', () => {
    expect(component.gridRows.length).toBe(component.calculations.length);

    expect(component.gridRows[0]).toEqual({
      targetField: 'GTIN',
      dataType: 'String (Text)',
      sourceFieldName: '12 digits UPC',
      sourceSampleValuesText: '690291087745, 690291087639, 690291087647',
      formula: 'LPAD(COALESCE(NULLIF(TRIM("12 Digit UPC"), ""), TRIM("UPC")), 14, "0")',
    });

    expect(component.gridRows[2].formula).toBeNull();
  });

  it('should return early when formula is null in checkFormulaOverflow', () => {
    const host = document.createElement('div');
    const updateSpy = jest.spyOn(component.formulaTooltips, 'update');

    component.checkFormulaOverflow(
      { currentTarget: host } as unknown as MouseEvent,
      null,
      'PS_GROUP'
    );

    expect(updateSpy).not.toHaveBeenCalled();
  });

  it('should not update tooltip when formula element is missing in checkFormulaOverflow', () => {
    const host = document.createElement('div');
    const updateSpy = jest.spyOn(component.formulaTooltips, 'update');

    component.checkFormulaOverflow(
      { currentTarget: host } as unknown as MouseEvent,
      'NULLIF("Wt.", 0.01)',
      'INDV_WEIGHT'
    );

    expect(updateSpy).not.toHaveBeenCalled();
  });

  it('should not update tooltip when formula does not overflow in checkFormulaOverflow', () => {
    const host = document.createElement('div');
    const text = document.createElement('span');
    text.className = 'formula-text';
    host.appendChild(text);

    Object.defineProperty(text, 'scrollWidth', { configurable: true, value: 120 });
    Object.defineProperty(text, 'offsetWidth', { configurable: true, value: 120 });

    const updateSpy = jest.spyOn(component.formulaTooltips, 'update');

    component.checkFormulaOverflow(
      { currentTarget: host } as unknown as MouseEvent,
      'List Price Effective March 10, 2025 * 0.9',
      'COL3'
    );

    expect(updateSpy).not.toHaveBeenCalled();
  });

  it('should update tooltip map when formula overflows in checkFormulaOverflow', () => {
    const host = document.createElement('div');
    const text = document.createElement('span');
    text.className = 'formula-text';
    host.appendChild(text);

    Object.defineProperty(text, 'scrollWidth', { configurable: true, value: 300 });
    Object.defineProperty(text, 'offsetWidth', { configurable: true, value: 120 });

    component.checkFormulaOverflow(
      { currentTarget: host } as unknown as MouseEvent,
      'LEFT(NULLIF(TRIM(TSC_CATALOG_NO), ""), 2) AS VENDOR_CATALOG_NO',
      'VENDOR_CATALOG_NO'
    );

    expect(component.formulaTooltips()['VENDOR_CATALOG_NO']).toBe(
      'LEFT(NULLIF(TRIM(TSC_CATALOG_NO), ""), 2) AS VENDOR_CATALOG_NO'
    );
  });

  it('should preserve existing tooltips when another overflow is detected', () => {
    const host = document.createElement('div');
    const text = document.createElement('span');
    text.className = 'formula-text';
    host.appendChild(text);

    Object.defineProperty(text, 'scrollWidth', { configurable: true, value: 260 });
    Object.defineProperty(text, 'offsetWidth', { configurable: true, value: 100 });

    component.formulaTooltips.set({ GTIN: 'existing-formula' });

    component.checkFormulaOverflow(
      { currentTarget: host } as unknown as MouseEvent,
      'NULLIF("Wt.", 0.01)',
      'INDV_WEIGHT'
    );

    expect(component.formulaTooltips()).toEqual({
      GTIN: 'existing-formula',
      INDV_WEIGHT: 'NULLIF("Wt.", 0.01)',
    });
  });
});
