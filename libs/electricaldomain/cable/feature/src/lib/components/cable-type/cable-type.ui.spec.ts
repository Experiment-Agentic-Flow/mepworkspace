import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CableTypeUi } from './cable-type.ui';
import { CableFacade, CableTypeOptions } from '@hcworkspace/electricaldomain/cable/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';

describe('CableTypeUi', () => {
  let component: CableTypeUi;
  let fixture: ComponentFixture<CableTypeUi>;
  let cableTypeOpts: CableTypeOptions = {
    id: {
      availableOptions: []
    }
  }
  let cableFacade: Partial<CableFacade> = {
    cableTypeId$: of(123),
    fetchedCableTypeOptions$: of(cableTypeOpts)
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CableTypeUi,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })],
      providers: [{ provide: CableFacade, useValue: cableFacade }]
    }).compileComponents();

    fixture = TestBed.createComponent(CableTypeUi);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

describe('getCableTypeDescriptionText', () => {
  let component: CableTypeUi;
  let fixture: ComponentFixture<CableTypeUi>;

  fixture = TestBed.createComponent(CableTypeUi);
  component = fixture.componentInstance;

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
        }
      ]
    }
  };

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
  let component: CableTypeUi;
  let fixture: ComponentFixture<CableTypeUi>;

  fixture = TestBed.createComponent(CableTypeUi);
  component = fixture.componentInstance;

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
        }
      ]
    }
  };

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
  let component: CableTypeUi;
  let fixture: ComponentFixture<CableTypeUi>;

  fixture = TestBed.createComponent(CableTypeUi);
  component = fixture.componentInstance;

  const cableTypeOpts: CableTypeOptions = {
    id: {
      availableOptions: [
        {
          value: 123,
          description: 'Type A',
          material: 'Copper',
          codes: ['4D1', 'H07Z1-U - 1', 'EN 50525-3-31', 'Z1D' ],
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
        }
      ]
    }
  };

  it('should return the formated code when cableTypeId and opts are valid', () => {
    const result = component.getCableTypeCodesText(123, cableTypeOpts);
    expect(result).toBe('(4D1) (H07Z1-U - 1) (EN 50525-3-31) (Z1D)');
  });

  it('should return an empty string when cableTypeId is null', () => {
    const result = component.getCableTypeCodesText(null, cableTypeOpts);
    expect(result).toBe('');
  });

  it('should return an empty string when opts is null', () => {
    const result = component.getCableTypeCodesText(456, null);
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