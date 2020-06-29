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
                { provide: UnitsFacade, useFactory: () => unitsFacadeStub },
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
    });
});