import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';

import { TranslocoTestingModule } from '@jsverse/transloco';
import { ChangeHistoryRowComponent } from './change-history-row.component';
import { UtilsCommonModule } from '@hcworkspace/ecui/utils-common';
import { ChangeType, ChangeHistoryRow, ChangeHistoryRowEntry } from '@hcworkspace/ecui/utils-common-model';

describe(ChangeHistoryRowComponent.name, () => {
  let component: ChangeHistoryRowComponent;
  let fixture: ComponentFixture<ChangeHistoryRowComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        ChangeHistoryRowComponent,
        FormsModule,
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),

        UtilsCommonModule
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(ChangeHistoryRowComponent);
    component = fixture.componentInstance;
  });

  describe('changeHistoryRow', () => {
    it('should set expandPaddingTop to 12px and keep default changePartMaxLength when baseEntry is set but rowTitle is absent', () => {
      const row = new ChangeHistoryRow();
      row.changeType = ChangeType.Update;
      row.baseEntry = new ChangeHistoryRowEntry('Code', 'ABC', 'DEF');

      component.changeHistoryRow = row;
      fixture.detectChanges();

      expect(component['change']).toBe(row);
      expect(component['expandPaddingTop']).toBe('12px');
      expect(component['changePartMaxLength']).toBe('110px');
      expect(component['isExpanded']).toBe(false);
    });

    it('should set expandPaddingTop to 12px and keep default changePartMaxLength when rowTitle is set but baseEntry is absent', () => {
      const row = new ChangeHistoryRow();
      row.changeType = ChangeType.Update;
      row.rowTitle = 'Item';

      component.changeHistoryRow = row;
      fixture.detectChanges();

      expect(component['change']).toBe(row);
      expect(component['expandPaddingTop']).toBe('12px');
      expect(component['changePartMaxLength']).toBe('110px');
      expect(component['isExpanded']).toBe(false);
    });

    it('should set expandPaddingTop to 22px and changePartMaxLength to 220px when changeType is Add and both baseEntry and rowTitle are present', () => {
      const row = new ChangeHistoryRow();
      row.changeType = ChangeType.Add;
      row.rowTitle = 'Item';
      row.baseEntry = new ChangeHistoryRowEntry('Code', 'ABC', 'DEF');

      component.changeHistoryRow = row;
      fixture.detectChanges();

      expect(component['change']).toBe(row);
      expect(component['expandPaddingTop']).toBe('22px');
      expect(component['changePartMaxLength']).toBe('220px');
      expect(component['isExpanded']).toBe(false);
    });
  });
});