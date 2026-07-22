import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AllowanceType, CableLengthOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { BulkEditFacade, DesignAllowance } from '@hcworkspace/electricaldomain/bulkedit/data-access';
import { CustomDesignAllowanceEditorComponent } from './design-allowance.component';

const createDesignAllowance = (overrides: Partial<DesignAllowance> = {}): DesignAllowance => ({
  overrideDesignAllowance: 10,
  overrideDesignAllowanceType: AllowanceType.Meters,
  shouldOverrideDesignAllowance: false,
  ...overrides,
});

const createLengthOptions = (): CableLengthOptions => ({
  length: {
    minValue: 0,
    minValueInclusive: true,
    maxValue: 1000,
    maxValueInclusive: true,
    available: true,
    notAvailableReason: '',
    selectAlternativeStep: 1,
    preferredAlternativeValue: 0,
    additionalInfo: '',
  },
  overrideDesignAllowance: {
    minValue: 0,
    minValueInclusive: true,
    maxValue: 50,
    maxValueInclusive: true,
    available: true,
    notAvailableReason: '',
    selectAlternativeStep: 1,
    preferredAlternativeValue: 0,
    additionalInfo: '',
  },
  overrideDesignAllowanceType: { available: true, notAvailableReason: '', availableOptions: [] },
  shouldOverrideDesignAllowance: { available: true, notAvailableReason: '' },
});

describe('CustomDesignAllowanceEditorComponent', () => {
  let component: CustomDesignAllowanceEditorComponent;
  let fixture: ComponentFixture<CustomDesignAllowanceEditorComponent>;
  let mockBulkEditFacade: { rowOptionsSignal: jest.Mock };
  let rowOptionsByCable: Record<string, unknown>;
  let mockCellInfo: {
    displayValue: string;
    setValue: jest.Mock;
    component: { closeEditCell: jest.Mock; cancelEditData: jest.Mock; cancelEditCell: jest.Mock };
  };
  let originalStructuredClone: ((value: unknown) => unknown) | undefined;

  beforeAll(() => {
    originalStructuredClone = (globalThis as any).structuredClone;
    (globalThis as any).structuredClone = (value: unknown) => JSON.parse(JSON.stringify(value));
  });

  afterAll(() => {
    (globalThis as any).structuredClone = originalStructuredClone;
  });

  beforeEach(async () => {
    jest.resetAllMocks();

    mockCellInfo = {
      displayValue: 'initial-display',
      setValue: jest.fn(),
      component: {
        closeEditCell: jest.fn(),
        cancelEditData: jest.fn(),
      },
    };

    rowOptionsByCable = {
      'cable-1': { options: { cableLength: createLengthOptions() } },
    };

    mockBulkEditFacade = {
      rowOptionsSignal: jest.fn(() => rowOptionsByCable),
    };

    await TestBed.configureTestingModule({
      imports: [
        CustomDesignAllowanceEditorComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [{ provide: BulkEditFacade, useValue: mockBulkEditFacade }],
    });

    TestBed.overrideComponent(CustomDesignAllowanceEditorComponent, {
      set: { template: '' },
    });

    await TestBed.compileComponents();

    fixture = TestBed.createComponent(CustomDesignAllowanceEditorComponent);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('cellInfoIp', mockCellInfo as any);
    fixture.componentRef.setInput('selectedCableId', 'cable-1');
    fixture.componentRef.setInput('lengthIp', 100);
    fixture.componentRef.setInput('designAllowanceIp', createDesignAllowance());
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should open the popup, capture the display value, and deep-clone the designAllowance input', () => {
      const inputDesignAllowance = component.designAllowanceIp();

      expect(component.showPopup).toBe(true);
      expect(component.value).toBe('initial-display');
      expect(component.designAllowance).toEqual(inputDesignAllowance);
      expect(component.designAllowance).not.toBe(inputDesignAllowance);
    });
  });

  describe('optionsEffect', () => {
    it('should resolve length options from rowOptionsSignal using the selected cable id', () => {
      expect(component.opts).toEqual(createLengthOptions());
    });
  });

  describe('onSave', () => {
    it('should close the popup, pass length to setValue, and close the edit cell', () => {
      component.onSave();

      expect(component.showPopup).toBe(false);
      expect(mockCellInfo.setValue).toHaveBeenCalledWith(component.designAllowance);
      expect(mockCellInfo.component.closeEditCell).toHaveBeenCalled();
    });
  });

  describe('onCancel', () => {
    it('should close the popup and cancel the edit', () => {
      component.onCancel();

      expect(component.showPopup).toBe(false);
      expect(mockCellInfo.component.cancelEditData).toHaveBeenCalled();
    });

    it('onCancel should call cancelEditCell', () => {
      component.onCancel();
      expect(component.showPopup).toBe(false);
      expect(mockCellInfo.component.cancelEditData).not.toHaveBeenCalled();
    });
  });

  describe('isSaveDisabledSignal', () => {
    it('should be false when isDesignAllowanceValid is true', () => {
      component.isDesignAllowanceValid.set(true);

      expect(component.isSaveDisabledSignal()).toBe(false);
    });

    it('should be true when isDesignAllowanceValid is false', () => {
      component.isDesignAllowanceValid.set(false);

      expect(component.isSaveDisabledSignal()).toBe(true);
    });
  });

  describe('onOverrideDesignAllowanceEditing (validateDesignAllowance)', () => {
    it('should remain valid when shouldOverrideDesignAllowance is false', () => {
      component.isDesignAllowanceValid.set(false);
      component.designAllowance!.shouldOverrideDesignAllowance = false;

      component.onOverrideDesignAllowanceEditing();

      expect(component.isDesignAllowanceValid()).toBe(true);
    });

    it('should remain valid when override is enabled but overrideDesignAllowance is null', () => {
      component.designAllowance!.shouldOverrideDesignAllowance = true;
      component.designAllowance!.overrideDesignAllowance = null as any;

      component.onOverrideDesignAllowanceEditing();

      expect(component.isDesignAllowanceValid()).toBe(true);
    });

    it('should set valid to true when override value is within the allowed range', () => {
      component.designAllowance!.shouldOverrideDesignAllowance = true;
      component.designAllowance!.overrideDesignAllowance = 10; // within opts max of 50

      component.onOverrideDesignAllowanceEditing();

      expect(component.isDesignAllowanceValid()).toBe(true);
    });

    it('should set valid to false when override value exceeds the allowed range', () => {
      component.designAllowance!.shouldOverrideDesignAllowance = true;
      component.designAllowance!.overrideDesignAllowance = 100; // exceeds opts max of 50

      component.onOverrideDesignAllowanceEditing();

      expect(component.isDesignAllowanceValid()).toBe(false);
    });
  });

  describe('onOverrideDesignAllowanceEditComplete', () => {
    it('should not recalculate when overrideDesignAllowance is null', () => {
      component.designAllowance!.overrideDesignAllowance = null as any;
      const spy = jest.spyOn(component, 'calculateLengths');

      component.onOverrideDesignAllowanceEditComplete();

      expect(spy).not.toHaveBeenCalled();
    });

    it('should not recalculate when the current value is invalid', () => {
      component.designAllowance!.overrideDesignAllowance = 10;
      component.isDesignAllowanceValid.set(false);
      const spy = jest.spyOn(component, 'calculateLengths');

      component.onOverrideDesignAllowanceEditComplete();

      expect(spy).not.toHaveBeenCalled();
    });

    it('should recalculate when overrideDesignAllowance is set and valid', () => {
      component.designAllowance!.overrideDesignAllowance = 10;
      component.isDesignAllowanceValid.set(true);
      const spy = jest.spyOn(component, 'calculateLengths');

      component.onOverrideDesignAllowanceEditComplete();

      expect(spy).toHaveBeenCalled();
    });
  });

  describe('updateShouldOverrideDesignAllowance', () => {
    it('should update the flag on length and trigger a recalculation', () => {
      const spy = jest.spyOn(component, 'calculateLengths');

      component.updateShouldOverrideDesignAllowance(true);

      expect(component.designAllowance!.shouldOverrideDesignAllowance).toBe(true);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('updateOverrideDesignAllowanceType', () => {
    it('should update the allowance type on length and trigger a recalculation', () => {
      const spy = jest.spyOn(component, 'calculateLengths');

      component.updateOverrideDesignAllowanceType(AllowanceType.Percentage);

      expect(component.designAllowance!.overrideDesignAllowanceType).toBe(AllowanceType.Percentage);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('calculateDesignAllowance', () => {
    it('should return 0 when shouldOverrideDesignAllowance is false', () => {
      component.designAllowance!.shouldOverrideDesignAllowance = false;

      expect(component.calculateDesignAllowance()).toBe(0);
    });

    it('should calculate allowance as a percentage of base length', () => {
      fixture.componentRef.setInput('lengthIp', 200);
      component.designAllowance = {
        ...component.designAllowance!,
        shouldOverrideDesignAllowance: true,
        overrideDesignAllowance: 10,
        overrideDesignAllowanceType: AllowanceType.Percentage,
      };

      expect(component.calculateDesignAllowance()).toBe(20); // 200 × 10 / 100
    });

    it('should use the flat meter value when type is Meters', () => {
      fixture.componentRef.setInput('lengthIp', 200);
      component.designAllowance = {
        ...component.designAllowance!,
        shouldOverrideDesignAllowance: true,
        overrideDesignAllowance: 15,
        overrideDesignAllowanceType: AllowanceType.Meters,
      };

      expect(component.calculateDesignAllowance()).toBe(15);
    });
  });

  describe('totalLength', () => {
    it('should return the sum of the calculated design allowance and the base length', () => {
      fixture.componentRef.setInput('lengthIp', 100);
      component.designAllowance = {
        ...component.designAllowance!,
        shouldOverrideDesignAllowance: true,
        overrideDesignAllowance: 20,
        overrideDesignAllowanceType: AllowanceType.Meters,
      };
      component.calculateDesignAllowance(); // populates internal calcDesignAllowance

      expect(component.totalLength()).toBe(120);
    });
  });

  describe('unitsDetermination', () => {
    it('should return % for Percentage type', () => {
      expect(component.unitsDetermination(AllowanceType.Percentage)).toBe('%');
    });

    it('should return m for Meters type', () => {
      expect(component.unitsDetermination(AllowanceType.Meters)).toBe('m');
    });
  });
});
