import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from "@angular/material/icon";
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';

import { TranslocoTestingModule, TRANSLOCO_CONFIG } from "@ngneat/transloco";
import { EstimateInfoComponent } from './estimate-info.component';
import { Estimate } from "./spreadsheet/data/Estimate";
import { TwineCommonModule } from '../../../../../twine-libraries/src/lib/common/twine-common.module';
import { EstimatesFacade } from "../../../../../twine-persist/src/lib/+state/estimates/estimates.facade";
import { UnitsFacade } from "../../../../../twine-persist/src/lib/+state/units/units.facade";
import { UnitDto } from "../../../../../twine-persist/src/lib/units/models/dto/unit-dto";

describe(EstimateInfoComponent.name, () => {
    let component: EstimateInfoComponent;
    let fixture: ComponentFixture<EstimateInfoComponent>;

    beforeEach(async(() => {
        const unitsFacadeStub = <any>{
            get allUnitOfMeasureAndMetadata$() { return of(null); },
            loadAllUnitOfMeasureAndMetadata() { },
            clearUnits() { },
        }
      
        const estimatesFacadeStub = <any>{
            get allEstimates$() { return of(null); },
            get error$() { return of(null); },
            get createdEstimate$() { return of(null); },
            loadAll() { },
            clearEstimatesState() { },
            createEstimate() { }
        }

        TestBed.configureTestingModule({
            imports: [FormsModule, MatIconModule, RouterTestingModule, HttpClientTestingModule, TwineCommonModule, TranslocoTestingModule],
            declarations: [EstimateInfoComponent],
            providers: [
                { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
                { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
                { provide: UnitsFacade, useFactory: () => unitsFacadeStub }
            ]
        }).compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(EstimateInfoComponent);
        component = fixture.componentInstance;
        component.estimate = new Estimate("1", "test");
        component.estimate.info.projectSize = 1000;
        component.estimate.info.projectUnit = 'm2';
        fixture.detectChanges();
    });

    it('should create', () => {
       expect(component).toBeTruthy();
       expect(component.name.value).toBe("test");
       expect(component.size.value).toBe("1000");
       expect(component.unitLogic.value).toBe("m2");
    });

    it('changeName', () => {
        const spy = spyOn(component.updated, 'emit');
        component.name.value = "ABC";
        component.changeName();

        expect(spy).toHaveBeenCalled();
        expect(component.estimate.name).toBe("ABC");
    });

    it('changeSize', () => {
        const spy = spyOn(component.updated, 'emit');
        component.size.value = "1234.56";
        component.changeSize();

        expect(spy).toHaveBeenCalled();
        expect(component.estimate.info.projectSize).toBe(1234.56);
    });

    it('onSuggestionEntered', () => {
        let u1 = new UnitDto();
        u1.unit = 'sqft';
        let u2 = new UnitDto();
        u2.unit = 'm2';
        component.unitSearchProvider.setItems([u1, u2]);

        component.unitLogic.value = 'sqft';
        component.onSuggestionEntered(undefined);
        expect(component.estimate.info.projectUnit).toBe('sqft');

        component.unitLogic.value = 'aaa';
        component.onSuggestionEntered(undefined);
        expect(component.unitLogic.hasError).toBeTruthy();
    });
});