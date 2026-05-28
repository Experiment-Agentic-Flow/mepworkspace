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

  beforeEach(async () => {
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
    it('should create with okDisabled true and no tooltip name when no name is set', () => {
      expect(component).toBeTruthy();
      expect(component.okDisabled).toBeTrue();
      expect(component.toolTipName).toBe('');
      expect(component.estimateItems.length).toBe(0);
    });
  });

  describe('toolTipName', () => {
    it('should return empty string when nameLogic has no value', () => {
      expect(component.toolTipName).toBe('');
    });

    it('should return the nameLogic value when nameLogic has a value', () => {
      component.nameLogic.value = 'My Estimate';
      expect(component.toolTipName).toBe('My Estimate');
    });
  });

  describe('init', () => {
    it('should set data, compute a copy name and enable the ok button when called with a source estimate', () => {
      const data = new DuplicateEstimateData();
      const sourceEstimate = { id: '1', name: 'Estimate 1' } as MEPEstimateDto;
      data.init(sourceEstimate);
      const existingEstimate = { id: '2', name: 'Estimate 2' } as MEPEstimateDto;

      component.init(data, [existingEstimate]);

      expect(component.data).toBe(data);
      expect(component.data.sourceEstimate).toBe(sourceEstimate);
      expect(component.nameLogic.hasValue).toBeTrue();
      expect(component.nameLogic.value).toBeTruthy();
      expect(component.data.name).toBe(component.nameLogic.value);
      expect(component.toolTipName).toBe(component.nameLogic.value);
      expect(component.okDisabled).toBeFalse();
    });

    it('should preserve default data flag values after init when called with a source estimate', () => {
      const data = new DuplicateEstimateData();
      data.init({ id: '1', name: 'Estimate 1' } as MEPEstimateDto);

      component.init(data, []);

      expect(data.includeItems).toBeTrue();
      expect(data.includeTotalsPageItems).toBeTrue();
      expect(data.clearQuantities).toBeFalse();
      expect(data.includeWbses).toBeTrue();
      expect(data.panelHeight).toBe(DuplicateEstimateData.panelHeight);
    });
  });

  describe('checkBoxClicked', () => {
    it('should toggle clearQuantities from false to true when clearQuantities field is clicked', () => {
      const data = new DuplicateEstimateData();
      data.init({ id: '1', name: 'Estimate 1' } as MEPEstimateDto);
      component.init(data, []);

      expect(data.clearQuantities).toBeFalse();
      component.checkBoxClicked(data.clearQuantitiesFieldName);
      expect(data.clearQuantities).toBeTrue();
    });

    it('should toggle includeWbses from true to false when includeWbses field is clicked', () => {
      const data = new DuplicateEstimateData();
      data.init({ id: '1', name: 'Estimate 1' } as MEPEstimateDto);
      component.init(data, []);

      expect(data.includeWbses).toBeTrue();
      component.checkBoxClicked(data.includeWbsesFieldName);
      expect(data.includeWbses).toBeFalse();
    });

    it('should toggle includeTotalsPageItems from true to false when includeTotalsPageItems field is clicked', () => {
      const data = new DuplicateEstimateData();
      data.init({ id: '1', name: 'Estimate 1' } as MEPEstimateDto);
      component.init(data, []);

      expect(data.includeTotalsPageItems).toBeTrue();
      component.checkBoxClicked(data.includeTotalsPageItemsFieldName);
      expect(data.includeTotalsPageItems).toBeFalse();
    });

    it('should set clearQuantities to false when includeItems is toggled off', () => {
      const data = new DuplicateEstimateData();
      data.init({ id: '1', name: 'Estimate 1' } as MEPEstimateDto);
      component.init(data, []);
      data.clearQuantities = true;

      component.checkBoxClicked(data.includeItemsFieldName);

      expect(data.includeItems).toBeFalse();
      expect(data.clearQuantities).toBeFalse();
    });

    it('should not reset clearQuantities when includeItems is toggled back to true', () => {
      const data = new DuplicateEstimateData();
      data.init({ id: '1', name: 'Estimate 1' } as MEPEstimateDto);
      component.init(data, []);
      data.includeItems = false;

      component.checkBoxClicked(data.includeItemsFieldName);

      expect(data.includeItems).toBeTrue();
    });
  });

  describe('nameEditingComplete', () => {
    it('should update data.name with the current nameLogic value when called', () => {
      const data = new DuplicateEstimateData();
      data.init({ id: '1', name: 'Estimate 1' } as MEPEstimateDto);
      component.init(data, []);
      component.nameLogic.value = 'Updated Estimate Name';

      component.nameEditingComplete();

      expect(component.data.name).toBe('Updated Estimate Name');
    });
  });

  describe('name validation', () => {
    it('should return true when validatorBlur is called with a valid unique name', () => {
      const data = new DuplicateEstimateData();
      data.init({ id: '1', name: 'Estimate 1' } as MEPEstimateDto);
      component.init(data, [{ id: '2', name: 'Estimate 2' } as MEPEstimateDto]);
      component.nameLogic.value = 'Estimate 1.1';

      expect(component.nameLogic.validatorBlur()).toBeTrue();
    });
  });
});
