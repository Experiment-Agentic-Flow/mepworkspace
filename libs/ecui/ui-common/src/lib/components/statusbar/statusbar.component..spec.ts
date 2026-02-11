import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { ViewColumnInfo } from '../../view/view-info';

import { StatusBarComponent } from './statusbar.component';

describe(StatusBarComponent.name, () => {
    let component: StatusBarComponent;
    let fixture: ComponentFixture<StatusBarComponent>;
  
    beforeEach(async() => {
      await TestBed.configureTestingModule({
        imports: [StatusBarComponent],
        providers: [
          provideZoneChangeDetection()
        ]
      }).compileComponents();
    });
  
    beforeEach(() => {
      fixture = TestBed.createComponent(StatusBarComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });
  
    it('should work', () => {
      expect(component).toBeTruthy();
      expect(component.isSectionLabel({} as ViewColumnInfo)).toBeTruthy();

      expect(component.getEntryLabel(undefined)).toBe('');
      expect(component.getEntryLabel({ label: 'Total'} as ViewColumnInfo)).toBe('Total');
      expect(component.getEntryLabel({ fieldDisplayName: 'Total'} as ViewColumnInfo)).toBe('Total');

      expect(component.getEntryText(undefined)).toBe('');
      component.dataItem = { 'total': undefined };
      expect(component.getEntryText({ fieldName: 'total'} as ViewColumnInfo)).toBe('');
      component.dataItem = { 'total': 123 };
      expect(component.getEntryText({ fieldName: 'total'} as ViewColumnInfo)).toBe('123');
      component.entryTextGetter = () => '';
      expect(component.getEntryText({ fieldName: 'total'} as ViewColumnInfo)).toBe('');

      expect(component.entryAlign(undefined)).toBe("right");
      expect(component.entryAlign({ dataType: DataType.Number} as ViewColumnInfo)).toBe("right");
      expect(component.entryAlign({ dataType: DataType.String} as ViewColumnInfo)).toBe("left");
      expect(component.entryAlign({ align: 'right'} as ViewColumnInfo)).toBe("right");
      expect(component.entryAlign({ align: 'left'} as ViewColumnInfo)).toBe("left");
    });
})