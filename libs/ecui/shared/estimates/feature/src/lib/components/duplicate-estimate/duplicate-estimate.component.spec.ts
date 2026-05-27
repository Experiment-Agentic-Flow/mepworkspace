import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { HttpClientModule } from '@angular/common/http';
import { DuplicateEstimateComponent } from './duplicate-estimate.component';
import { DuplicateEstimateData } from './duplicate-estimate-data';

import { MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';

describe('DuplicateEstimateComponent', () => {
  let component: DuplicateEstimateComponent;
  let fixture: ComponentFixture<DuplicateEstimateComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        RouterTestingModule,
        UiCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        HttpClientModule,
      ],
      declarations: [DuplicateEstimateComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DuplicateEstimateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
      expect(component.okDisabled).toBeTruthy();
    });
  });

  describe('init', () => {
    it('should initialize data, toggle checkboxes and validate name', () => {
      expect(component.toolTipName).toBe('');

      const data = new DuplicateEstimateData();
      const sourceEstimate = { id: '1', name: 'Estimate 1' } as MEPEstimateDto;
      data.init(sourceEstimate);
      const est = { id: '2', name: 'Estimate 2' } as MEPEstimateDto;
      component.init(data, [est]);

      expect(component.data).toBeDefined();
      expect(component.estimateItems.length).toBe(0);

      expect(data.sourceEstimate).toBeDefined();
      expect(component.nameLogic.hasValue).toBeTruthy();
      expect(component.toolTipName).toBeTruthy();
      expect(component.okDisabled).toBeFalsy();
      expect(data.panelHeight).toBe(DuplicateEstimateData.panelHeight);

      component.checkBoxClicked(data.clearQuantitiesFieldName);
      component.checkBoxClicked(data.includeWbsesFieldName);
      component.checkBoxClicked(data.includeTotalsPageItemsFieldName);
      expect(data.includeItems).toBeTruthy();
      expect(data.clearQuantities).toBeTruthy();
      expect(data.includeWbses).toBeFalsy();
      expect(data.includeTotalsPageItems).toBeFalsy();

      component.checkBoxClicked(data.includeItemsFieldName);
      expect(data.includeItems).toBeFalsy();
      expect(data.clearQuantities).toBeFalsy();

      component.checkBoxClicked(data.includeItemsFieldName);
      expect(data.includeItems).toBeTruthy();

      component.nameLogic.value = 'Estimate 1.1';
      expect(component.nameLogic.validatorBlur()).toBeTruthy();
    });
  });
});
