import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { of } from 'rxjs';

import { CustomEuroClassEditorComponent } from './euro-class.component';
import { CableService } from 'libs/electricaldomain/cable/data-access/src/lib/services/cable.services';
import {
  CableEuroClassification,
  CableEuroClassificationOptions,
  EuroClass,
} from '@hcworkspace/electricaldomain/cable/data-access';
import {
  getEuroClassificationDisplayValue,
  getNormalizedEuroClassification,
} from '@hcworkspace/electricaldomain/bulkedit/data-access';

describe('CustomEuroClassEditorComponent', () => {
  let component: CustomEuroClassEditorComponent;
  let fixture: ComponentFixture<CustomEuroClassEditorComponent>;
  let mockCableService: jest.Mocked<CableService>;

  const mockCellInfo = {
    setValue: jest.fn(),
  };

  const mockEc: CableEuroClassification = {
    euroClass: EuroClass.ClassAca,
    smokeProduction: 1,
    acidity: 1,
    flamingDroplets: 1,
  };

  const mockOpts: CableEuroClassificationOptions = {
    euroClass: {
      available: true,
      availableOptions: [
        {
          value: EuroClass.ClassAca,
          displayValue: 'Aca',
          available: false,
          notAvailableReason: '',
        },
        {
          value: EuroClass.ClassB1ca,
          displayValue: 'B1ca',
          available: false,
          notAvailableReason: '',
        },
      ],
      notAvailableReason: '',
    },
    smokeProduction: {
      available: true,
      availableOptions: [],
      notAvailableReason: '',
    },
    acidity: {
      available: true,
      availableOptions: [],
      notAvailableReason: '',
    },
    flamingDroplets: {
      available: true,
      availableOptions: [],
      notAvailableReason: '',
    },
  };

  beforeEach(async () => {
    const cableServiceMock = {
      getCableEuroClassificationOptions: jest.fn(),
    } as unknown as jest.Mocked<CableService>;

    await TestBed.configureTestingModule({
      imports: [CustomEuroClassEditorComponent],
      providers: [{ provide: CableService, useValue: cableServiceMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomEuroClassEditorComponent);
    component = fixture.componentInstance;
    mockCableService = TestBed.inject(CableService) as jest.Mocked<CableService>;

    // Set up inputs
    fixture.componentRef.setInput('cellInfoIp', signal(mockCellInfo));
    fixture.componentRef.setInput('ecIp', signal(mockEc));
    fixture.componentRef.setInput('optsIp', signal(mockOpts));
    fixture.componentRef.setInput('ecInitDisplayValueIp', signal('Aca-s1a1d1'));

    // Mock the service method
    mockCableService.getCableEuroClassificationOptions.mockReturnValue(of(mockOpts));
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should initialize component properties', () => {
      component.ngOnInit();

      expect(component.isLoaded()).toBe(true);
      expect(component.value).toBe('Aca-s1a1d1');
      expect(component.ec).toEqual(mockEc);
      expect(component.showPopup).toBe(true);
      expect(component.opts).toBe(mockOpts);
    });

    it('should fetch options if optsIp is not provided', () => {
      fixture.componentRef.setInput('optsIp', signal(null as any));
      component.ngOnInit();

      expect(mockCableService.getCableEuroClassificationOptions).toHaveBeenCalledWith(mockEc.euroClass);
      expect(component.opts).toBe(mockOpts);
    });
  });

  describe('onSave', () => {
    beforeEach(() => {
      component.ngOnInit();
      // jest.spyOn(getEuroClassificationDisplayValue, 'getEuroClassificationDisplayValue').('Updated Display');
      // jest.spyOn(getNormalizedEuroClassification, 'getNormalizedEuroClassification').mockReturnValue(mockEc);
    });

    it('should save the changes and update cell value', () => {
      component.onSave();

      expect(component.showPopup).toBe(false);
      expect(getEuroClassificationDisplayValue).toHaveBeenCalledWith(component.ec, component.opts);
      expect(getNormalizedEuroClassification).toHaveBeenCalledWith(component.ec, component.opts);
      expect(mockCellInfo.setValue).toHaveBeenCalledWith(mockEc);
      expect(component.value).toBe('Updated Display');
    });

    it('should set value to "Undefined" when no valid class is selected', () => {
      component.opts = {
        euroClass: {
          available: true,
          availableOptions: [
            { value: EuroClass.Undefined, displayValue: 'Undefined', available: true, notAvailableReason: '' },
          ],
          notAvailableReason: '',
        },
        smokeProduction: { available: false, availableOptions: [], notAvailableReason: '' },
        flamingDroplets: { available: false, availableOptions: [], notAvailableReason: '' },
        acidity: { available: false, availableOptions: [], notAvailableReason: '' },
      };
      component.ec = { euroClass: EuroClass.Undefined, smokeProduction: 0, flamingDroplets: 0, acidity: 0 };
      component.onSave();
      expect(component.value).toBe('Undefined');
    });
  });

  describe('onCancel', () => {
    it('should close the popup', () => {
      component.showPopup = true;
      component.onCancel();

      expect(component.showPopup).toBe(false);
    });
  });

  describe('onUpdateEuroClass', () => {
    beforeEach(() => {
      component.ngOnInit();
    });

    it('should update euro class and fetch new options', () => {
      const event = { value: EuroClass.ClassB1ca } as any;
      const euroClass = { ...mockEc };

      component.onUpdateEuroClass(event, euroClass, mockOpts);

      expect(euroClass.euroClass).toBe(EuroClass.ClassB1ca);
      expect(mockCableService.getCableEuroClassificationOptions).toHaveBeenCalledWith(EuroClass.ClassB1ca);
      expect(component.currentStateEuroClassSignal()).toBe(EuroClass.ClassB1ca);
    });

    it('should not update if options are not provided', () => {
      const event = { value: EuroClass.ClassB1ca } as any;
      const euroClass = { ...mockEc };

      component.onUpdateEuroClass(event, euroClass, undefined);

      expect(euroClass.euroClass).toBe(EuroClass.ClassB1ca);
      expect(mockCableService.getCableEuroClassificationOptions).not.toHaveBeenCalled();
    });
  });

  describe('updateCableTypeOptionMap', () => {
    it('should populate the euroClassOptionMap', () => {
      component.updateCableTypeOptionMap(mockOpts);

      expect(component['euroClassOptionMap'].size).toBe(2);
      expect(component['euroClassOptionMap'].get(EuroClass.ClassAca)).toEqual(mockOpts.euroClass.availableOptions[0]);
    });

    it('should not repopulate if map is already populated', () => {
      component['euroClassOptionMap'].set(EuroClass.ClassAca, { value: EuroClass.ClassAca, label: 'Existing' } as any);
      component.updateCableTypeOptionMap(mockOpts);
    });
  });

  describe('updateEuroClassOptions', () => {
    beforeEach(() => {
      component.ngOnInit();
    });

    it('should fetch and set options', () => {
      component.updateEuroClassOptions();

      expect(mockCableService.getCableEuroClassificationOptions).toHaveBeenCalledWith(component.ec.euroClass);
      expect(component.opts).toBe(mockOpts);
    });
  });
});
