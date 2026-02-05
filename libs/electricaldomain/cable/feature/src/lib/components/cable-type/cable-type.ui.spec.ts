import { ComponentFixture, TestBed } from '@angular/core/testing';
import { languageEnglish } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { CableTypeUi } from './cable-type.ui';
import { CableFacade, CableTypeOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MatSelectChange } from '@angular/material/select';
import { of } from 'rxjs';
import { signal, provideZoneChangeDetection } from '@angular/core';
import { AptrinsicService } from 'libs/shared/platform/gainsight/util/src/lib/services/aptrinsic.service';

describe('CableTypeUi', () => {
  let component: CableTypeUi;
  let fixture: ComponentFixture<CableTypeUi>;
  const cableTypeOpts: CableTypeOptions = {
    id: {
      availableOptions: [
        {
          value: 123,
          description: 'Type A',
          material: 'Copper',
          codes: ['DT1', 'DT2'],
          available: true,
        },
        {
          value: 456,
          description: 'Type B',
          material: 'Aluminum',
          codes: ['DT3', 'DT5'],
          available: true,
        },
        {
          value: 789,
          description: 'Type C',
          material: 'Aluminum',
          codes: [],
          available: true,
        },
        {
          value: 100,
          description: 'Type D',
          material: 'Cooper',
          codes: ['4D1', 'H07Z1-U - 1', 'EN 50525-3-31', 'Z1D'],
          available: true,
        }
      ]
    }
  };
  let cableFacade: Partial<CableFacade> = {
    cableTypeId$: of(123),
    fetchedCableTypeOptions$: of(cableTypeOpts),
    typeIdChanged: jest.fn(),
    inputEnabledSignal: signal(true),
    cableTypeIdSignal: signal<number | undefined>(undefined),
    projectIdSignal: signal<string | undefined>('proj1'),
    cableIdSignal: signal<string | undefined>('cable1'),
  };

  let aptrinsicService : jest.Mocked<AptrinsicService>;

  beforeEach(async () => {

    aptrinsicService = {
        aptrinsicTrack: jest.fn()
    } as unknown as jest.Mocked<AptrinsicService>;

    await TestBed.configureTestingModule({
      imports: [CableTypeUi,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: [languageEnglish],
            defaultLang: languageEnglish,
          }
        })],
      providers: [
        { provide: CableFacade, useValue: cableFacade },
        { provide: AptrinsicService, useValue: aptrinsicService },
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CableTypeUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getCableTypeIdText', () => {
    it('should return the description concatenated with material when cableTypeId and opts are valid', () => {
      const result = component.getCableTypeIdText(123, cableTypeOpts);
      expect(result).toBe('Type A Copper');
    });
  });

  describe('getCableTypeDescriptionText', () => {
    it('should return the description when cableTypeId and opts are valid', () => {
      const result = component.getCableTypeDescriptionText(456, cableTypeOpts);
      expect(result).toBe('Type B');
    });

    it('should return an empty string when cableTypeId is null', () => {
      const result = component.getCableTypeDescriptionText(null, cableTypeOpts);
      expect(result).toBe('');
    });

    it('should return an empty string when opts is null', () => {
      const result = component.getCableTypeDescriptionText(456, null);
      expect(result).toBe('');
    });

    it('should return an empty string when opts is undefined', () => {
      const result = component.getCableTypeDescriptionText(123, undefined);
      expect(result).toBe('');
    });
  });

  describe('getCableTypeMaterialText', () => {
    it('should return the material when cableTypeId and opts are valid', () => {
      const result = component.getCableTypeMaterialText(123, cableTypeOpts);
      expect(result).toBe('Copper');
    });

    it('should return an empty string when cableTypeId is null', () => {
      const result = component.getCableTypeMaterialText(null, cableTypeOpts);
      expect(result).toBe('');
    });

    it('should return an empty string when opts is null', () => {
      const result = component.getCableTypeMaterialText(123, null);
      expect(result).toBe('');
    });

    it('should return an empty string when opts is undefined', () => {
      const result = component.getCableTypeMaterialText(456, undefined);
      expect(result).toBe('');
    });
  });

  describe('getCableTypeCodesText', () => {
    it('should return the formated code when cableTypeId and opts are valid', () => {
      const result = component.getCableTypeCodesText(100, cableTypeOpts);
      expect(result).toBe('(4D1) (H07Z1-U - 1) (EN 50525-3-31) (Z1D)');
    });

    it('should return an empty string when cableTypeId is null', () => {
      const result = component.getCableTypeCodesText(null, cableTypeOpts);
      expect(result).toBe('');
    });

    it('should return an empty string when opts is null', () => {
      const result = component.getCableTypeCodesText(123, null);
      expect(result).toBe('');
    });

    it('should return an empty string when opts is undefined', () => {
      const result = component.getCableTypeCodesText(456, undefined);
      expect(result).toBe('');
    });
    it('should return an empty string when length of codes is 0', () => {
      const result = component.getCableTypeCodesText(789, cableTypeOpts);
      expect(result).toBe('');
    });
  });

  describe('onUpdateCableType', () => {
    
    const spycableTypeIdSignal = jest.spyOn(cableFacade, 'typeIdChanged');

    it('should call onUpdateCableType with the correct event', () => {
      const mockEvent: MatSelectChange = { value: 963, source: { placeholder: 'mock' } as any };

      component.onUpdateCableType(mockEvent, cableTypeOpts);

      expect(spycableTypeIdSignal).toHaveBeenCalledWith(963);
    });

    it('should send Gainsight event when user selects a new cable type', () => {
      // Arrange
      const event = { value: 456 } as any;
      component.currentStateCableTypeIdSignal = signal<number | undefined>(123);
      // Pre-populate the map
      (component as any).updateCableTypeOptionMap(cableTypeOpts);

      // Act
      component.onUpdateCableType(event, cableTypeOpts);

      // Assert
      expect(aptrinsicService.aptrinsicTrack).toHaveBeenCalledWith('CableTypeSelected', {
        projectId: 'proj1',
        cableId: 'cable1',
        newTypeDescription: 'Type B',
        oldTypeDescription: 'Type A'
      });
      expect(spycableTypeIdSignal).toHaveBeenCalledWith(456);
      expect(component.currentStateCableTypeIdSignal()).toBe(456);
    });

    it('should not send Gainsight event if type is unchanged', () => {
      // Arrange
      const event = { value: 123 } as any;
      component.currentStateCableTypeIdSignal = signal<number | undefined>(123);
      (component as any).updateCableTypeOptionMap(cableTypeOpts);

      // Act
      component.onUpdateCableType(event, cableTypeOpts);

      // Assert
      expect(aptrinsicService.aptrinsicTrack).not.toHaveBeenCalled();
      expect(spycableTypeIdSignal).toHaveBeenCalledWith(123);
      expect(component.currentStateCableTypeIdSignal()).toBe(123);
    });

    it('should not send Gainsight event if options are missing', () => {
      // Arrange
      const event = { value: 999 } as any;
      component.currentStateCableTypeIdSignal = signal<number | undefined>(123);

      // Act
      component.onUpdateCableType(event, undefined);

      // Assert
      expect(aptrinsicService.aptrinsicTrack).not.toHaveBeenCalled();
    });
  });
});