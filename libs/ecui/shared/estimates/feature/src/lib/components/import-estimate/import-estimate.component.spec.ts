import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { HttpClientModule } from '@angular/common/http';
import { ImportEstimateComponent } from './import-estimate.component';
import { ImportEstimateData } from './import-estimate-data';

import { MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { ProjectDto } from '@hcworkspace/ecui/shared/projects/data-access';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { FieldUtils } from '@hcworkspace/ecui/utils-common';

describe('ImportEstimateComponent', () => {
  let component: ImportEstimateComponent;
  let fixture: ComponentFixture<ImportEstimateComponent>;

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
      declarations: [ImportEstimateComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ImportEstimateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create with okDisabled set to true when no data is loaded', () => {
      expect(component).toBeTruthy();
      expect(component.okDisabled).toBe(true);
    });
  });

  describe('init', () => {
    it('should populate projectItems excluding the current project and clear estimateItems when initialized', () => {
      const p1 = new ProjectDto();
      p1.id = '1';
      p1.name = 'P1';
      const p2 = new ProjectDto();
      p2.id = '2';
      p2.name = 'P2';
      const est = { id: '1', name: 'Estimate 1', projectId: p1.id } as MEPEstimateDto;
      const data = new ImportEstimateData();
      data.init(p2.id);

      expect(component.toolTipName).toBe('');

      component.init(data, [p1, p2], [est]);

      expect(component.data).toBe(data);
      expect(component.projectItems.length).toBe(1);
      expect(component.projectItems[0].key).toBe(p1.id);
      expect(component.estimateItems.length).toBe(0);
    });
  });

  describe('projectChanged', () => {
    it('should set sourceProjectId and populate estimateItems for the selected project when project is changed', () => {
      const p1 = new ProjectDto();
      p1.id = '1';
      p1.name = 'P1';
      const p2 = new ProjectDto();
      p2.id = '2';
      p2.name = 'P2';
      const est = { id: '1', name: 'Estimate 1', projectId: p1.id } as MEPEstimateDto;
      const data = new ImportEstimateData();
      data.init(p2.id);
      component.init(data, [p1, p2], [est]);

      component.projectChanged(p1.id);

      expect(data.sourceProjectId).toBe(p1.id);
      expect(component.estimateItems.length).toBe(1);
      expect(component.estimateItems[0].key).toBe(est.id);
      expect(component.estimateItems[0].text).toBe(est.name);
    });
  });

  describe('estimateChanged', () => {
    it('should set sourceEstimate, generate a copy name, and enable the ok button when an estimate is selected', () => {
      const p1 = new ProjectDto();
      p1.id = '1';
      p1.name = 'P1';
      const p2 = new ProjectDto();
      p2.id = '2';
      p2.name = 'P2';
      const est = { id: '1', name: 'Estimate 1', projectId: p1.id } as MEPEstimateDto;
      const data = new ImportEstimateData();
      data.init(p2.id);
      component.init(data, [p1, p2], [est]);
      component.projectChanged(p1.id);

      component.estimateChanged(est.id);

      expect(data.sourceEstimate).toBe(est);
      expect(component.nameLogic.hasValue).toBe(true);
      expect(component.toolTipName).toBeTruthy();
      expect(component.okDisabled).toBe(false);
      expect(data.panelHeight).toBe(ImportEstimateData.panelHeightImportWithSource);
    });
  });

  describe('checkBoxClicked', () => {
    it('should toggle individual checkbox fields when clicked', () => {
      const p1 = new ProjectDto();
      p1.id = '1';
      p1.name = 'P1';
      const p2 = new ProjectDto();
      p2.id = '2';
      p2.name = 'P2';
      const est = { id: '1', name: 'Estimate 1', projectId: p1.id } as MEPEstimateDto;
      const data = new ImportEstimateData();
      data.init(p2.id);
      component.init(data, [p1, p2], [est]);
      component.projectChanged(p1.id);
      component.estimateChanged(est.id);

      component.checkBoxClicked(data.clearQuantitiesFieldName);
      component.checkBoxClicked(data.includeWbsesFieldName);
      component.checkBoxClicked(data.includeTotalsPageItemsFieldName);

      expect(data.includeItems).toBe(true);
      expect(data.clearQuantities).toBe(true);
      expect(data.includeWbses).toBe(false);
      expect(data.includeTotalsPageItems).toBe(false);
    });

    it('should set clearQuantities to false when includeItems is unchecked', () => {
      const p1 = new ProjectDto();
      p1.id = '1';
      p1.name = 'P1';
      const p2 = new ProjectDto();
      p2.id = '2';
      p2.name = 'P2';
      const est = { id: '1', name: 'Estimate 1', projectId: p1.id } as MEPEstimateDto;
      const data = new ImportEstimateData();
      data.init(p2.id);
      component.init(data, [p1, p2], [est]);
      component.projectChanged(p1.id);
      component.estimateChanged(est.id);
      component.checkBoxClicked(data.clearQuantitiesFieldName); // enable clearQuantities first

      component.checkBoxClicked(data.includeItemsFieldName);

      expect(data.includeItems).toBe(false);
      expect(data.clearQuantities).toBe(false);
    });
  });

  describe('nameLogic validation', () => {
    it('should return true from validatorBlur when name has a valid value after estimate selection', () => {
      const p1 = new ProjectDto();
      p1.id = '1';
      p1.name = 'P1';
      const p2 = new ProjectDto();
      p2.id = '2';
      p2.name = 'P2';
      const est = { id: '1', name: 'Estimate 1', projectId: p1.id } as MEPEstimateDto;
      const data = new ImportEstimateData();
      data.init(p2.id);
      component.init(data, [p1, p2], [est]);
      component.projectChanged(p1.id);
      component.estimateChanged(est.id);

      component.nameLogic.value = 'Estimate 1.1';

      expect(component.nameLogic.validatorBlur()).toBe(true);
    });
  });

  describe('getCopyOfName', () => {
    it('should generate a name different from the original when all existing names are at max length', () => {
      const p1 = new ProjectDto();
      p1.id = '1';
      p1.name = 'P1';
      const p2 = new ProjectDto();
      p2.id = '2';
      p2.name = 'P2';
      const est = { id: '1', name: 'Estimate 1', projectId: p1.id } as MEPEstimateDto;
      const data = new ImportEstimateData();
      data.init(p2.id);
      component.init(data, [p1, p2], [est]);

      const estimates = [new MEPEstimateDto(), new MEPEstimateDto()];
      estimates[0].name = 'a'.repeat(256);
      estimates[1].name = 'a'.repeat(254) + '_1';
      const test = new MEPEstimateDto();
      test.name = 'a'.repeat(256);

      const name = FieldUtils.getCopyOfName(
        test.name,
        estimates.map((e) => e.name),
        undefined,
        component.copyOfTemplate,
        component.copyCountOfTemplate
      );

      expect(name).not.toBe(test.name);
      expect(name).toBeDefined();

      estimates.push(test);
      const temp = new MEPEstimateDto();
      temp.name = 'a'.repeat(256);
      const name2 = FieldUtils.getCopyOfName(
        temp.name,
        estimates.map((e) => e.name),
        undefined,
        component.copyOfTemplate,
        component.copyCountOfTemplate
      );

      expect(name2).toBeDefined();
    });
  });
});
