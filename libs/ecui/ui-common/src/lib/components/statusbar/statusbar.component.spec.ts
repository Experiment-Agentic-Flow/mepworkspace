import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { ViewColumnInfo } from '../../view/view-column-info';

import { StatusBarComponent } from './statusbar.component';

describe(StatusBarComponent.name, () => {
  let component: StatusBarComponent;
  let fixture: ComponentFixture<StatusBarComponent>;

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [StatusBarComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(StatusBarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create when initialized', () => {
    expect(component).toBeTruthy();
  });

  describe('isSectionLabel', () => {
    it('should return true when fieldName is absent', () => {
      expect(component.isSectionLabel({} as ViewColumnInfo)).toBe(true);
    });

    it('should return true when fieldName has no dots', () => {
      expect(component.isSectionLabel({ fieldName: 'total' } as ViewColumnInfo)).toBe(true);
    });

    it('should return false when fieldName contains dots', () => {
      expect(component.isSectionLabel({ fieldName: 'section.total' } as ViewColumnInfo)).toBe(false);
    });
  });

  describe('getEntryLabel', () => {
    it('should return empty string when columnInfo is undefined', () => {
      expect(component.getEntryLabel(undefined)).toBe('');
    });

    it('should return label when label is set on columnInfo', () => {
      expect(component.getEntryLabel({ label: 'Total' } as ViewColumnInfo)).toBe('Total');
    });

    it('should return fieldDisplayName when label is not set', () => {
      expect(component.getEntryLabel({ fieldDisplayName: 'Total' } as ViewColumnInfo)).toBe('Total');
    });
  });

  describe('getEntryText', () => {
    it('should return empty string when columnInfo is undefined', () => {
      expect(component.getEntryText(undefined)).toBe('');
    });

    it('should return empty string when dataItem value is undefined', () => {
      component.dataItem = { total: undefined };
      expect(component.getEntryText({ fieldName: 'total' } as ViewColumnInfo)).toBe('');
    });

    it('should return formatted value when dataItem contains the field value', () => {
      component.dataItem = { total: 123 };
      expect(component.getEntryText({ fieldName: 'total' } as ViewColumnInfo)).toBe('123');
    });

    it('should use entryTextGetter when it is provided', () => {
      component.dataItem = { total: 123 };
      component.entryTextGetter = jest.fn().mockReturnValue('custom');
      const result = component.getEntryText({ fieldName: 'total' } as ViewColumnInfo);
      expect(result).toBe('custom');
      expect(component.entryTextGetter).toHaveBeenCalledWith({ fieldName: 'total' });
    });

    it('should return empty string from entryTextGetter when getter returns empty', () => {
      component.dataItem = { total: 123 };
      component.entryTextGetter = () => '';
      expect(component.getEntryText({ fieldName: 'total' } as ViewColumnInfo)).toBe('');
    });
  });

  describe('entryAlign', () => {
    it('should return right when columnInfo is undefined', () => {
      expect(component.entryAlign(undefined)).toBe('right');
    });

    it('should return right when dataType is Number', () => {
      expect(component.entryAlign({ dataType: DataType.Number } as ViewColumnInfo)).toBe('right');
    });

    it('should return left when dataType is String', () => {
      expect(component.entryAlign({ dataType: DataType.String } as ViewColumnInfo)).toBe('left');
    });

    it('should return right when align is explicitly set to right', () => {
      expect(component.entryAlign({ align: 'right' } as ViewColumnInfo)).toBe('right');
    });

    it('should return left when align is explicitly set to left', () => {
      expect(component.entryAlign({ align: 'left' } as ViewColumnInfo)).toBe('left');
    });

    it('should prioritize align over dataType when both are set', () => {
      expect(component.entryAlign({ align: 'left', dataType: DataType.Number } as ViewColumnInfo)).toBe('left');
    });
  });
});
