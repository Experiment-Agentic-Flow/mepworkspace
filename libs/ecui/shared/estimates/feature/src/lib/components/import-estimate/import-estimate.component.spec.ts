import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { HttpClientModule } from '@angular/common/http';
import { ImportEstimateComponent, ImportEstimateData } from './import-estimate.component';

import { MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { ProjectDto } from '@hcworkspace/ecui/shared/projects/data-access';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';

describe(ImportEstimateComponent.name, () => {
    let component: ImportEstimateComponent;
    let fixture: ComponentFixture<ImportEstimateComponent>;

    beforeEach(waitForAsync(() => {
        TestBed.configureTestingModule({
            imports: [FormsModule, RouterTestingModule, UiCommonModule, TranslocoTestingModule, HttpClientModule],
            declarations:[ImportEstimateComponent]
          }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(ImportEstimateComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
        expect(component.okDisabled).toBeTruthy();
    });

    it('should work', () => {
        const p1 = new ProjectDto();
        p1.id = '1';
        p1.name = 'P1';

        const p2 = new ProjectDto();
        p2.id = '2';
        p2.name = 'P2';

        expect(component.toolTipName).toBe('');

        const data = new ImportEstimateData();
        data.init(p2.id);
        const est = { id: '1', name: 'Estimate 1', projectId: p1.id } as MEPEstimateDto;
        component.init(data, [p1, p2], [est]);

        expect(component.data).toBeDefined();
        expect(component.projectItems.length).toBe(1);
        expect(component.estimateItems.length).toBe(0);

        component.projectChanged(p1.id);
        expect(data.sourceProjectId).toBeDefined();
        expect(component.estimateItems.length).toBe(1);

        component.estimateChanged(est.id);
        expect(data.sourceEstimate).toBeDefined();
        expect(component.name.hasValue).toBeTruthy();
        expect(component.toolTipName).toBeTruthy();
        expect(component.okDisabled).toBeFalsy();
        expect(data.panelHeight).toBe(ImportEstimateData.panelHeightImportWithSource);

        component.checkBoxClicked('quant');
        component.checkBoxClicked('item');
        component.checkBoxClicked('wbs');
        component.checkBoxClicked('totalspageitem');
        expect(data.includeItems).toBeFalsy();
        expect(data.clearQuantities).toBeTruthy();
        expect(data.includeWbses).toBeFalsy();
        expect(data.includeTotalsPageItems).toBeFalsy();

        component.checkBoxClicked('item');
        expect(data.includeItems).toBeTruthy();

        component.name.value = 'Estimate 1.1';
        expect(component.name.validatorBlur()).toBeTruthy();

        const estimates = [new MEPEstimateDto(), new MEPEstimateDto()];
        estimates[0].name = 'a'.repeat(256);
        estimates[1].name = 'a'.repeat(254) + "_1";

        const test = new MEPEstimateDto();
        test.name = 'a'.repeat(256);

        const name = ImportEstimateComponent.getFreeName(test, estimates);
        expect(name !== test.name).toBeTruthy();

        estimates.push(test);
        const temp = new MEPEstimateDto();
        temp.name = 'a'.repeat(256);
        ImportEstimateComponent.getFreeName(temp, estimates);
    });
});
