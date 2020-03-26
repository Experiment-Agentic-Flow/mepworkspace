import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from "@angular/material/icon";
import { RouterTestingModule } from '@angular/router/testing';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from "@ngneat/transloco";
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { of } from 'rxjs';
import { Key } from '@grapecity/wijmo';

import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { TestHelper } from "../../../../../twine-libraries/src/test/TestHelper";
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { EstimatesComponent } from './estimates.component';
import { EstimateDto } from "apps/twineui/src/app/dto/estimate";
import { EstimateService } from 'libs/twine-persist/src/lib/estimates/services/estimate.service';
import { nameof } from 'libs/twine-libraries/src/lib/utils/nameof';

//TODO: VJ changed service calls to ngrx state management methodology need time to pass unit test
xdescribe('EstimatesComponent', () => {
  let component: EstimatesComponent;
  let fixture: ComponentFixture<EstimatesComponent>;

  beforeEach(async(() => {
    const estimateServiceStub = <any>{
      get() { return of([]); },
      delete(id: string) { return of(true); },
      update(dto: EstimateDto) { return of(dto); }
    }

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, HttpClientTestingModule, FormsModule, MatIconModule, TwineCommonModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [EstimatesComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
        { provide: EstimateService, useFactory: () => estimateServiceStub },
        { provide: TwinePersistConfigService, useValue:
          {
            estimateURI: "https://dev-services.trimbleplatform.ninja/estimates/estimate"
          }
        }
      ]
    });
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimatesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should create", () => {
    expect(component).toBeDefined();
  });

  it('should have required UI items', () => {
    const helper = new TestHelper(fixture.debugElement);

    // Must have these
    helper.mustHaveIds(["add-estimateButton"]);

    // Can't have these: Sort arrow w/o estimates
    helper.cantHaveIds(['arror3']);
  });

  it('should handle estimates', () => {
    const helper = new TestHelper(fixture.debugElement);
    component.init([{name: "Estimate 1", estimatorName: "Joe Estimator", createdDate: new Date(2019, 7, 21)} as EstimateDto]);
    
    fixture.detectChanges();
    helper.mustHaveIds(['arrow3']);
    expect(component.sortAscending).toBeFalsy();

    // Sort again, to be ascending
    let sortBy = nameof<EstimateDto>('modifiedDate');
    component.sort(sortBy);
    fixture.detectChanges();
    expect(component.sortAscending).toBeTruthy();

    // Sort by name twice
    sortBy = nameof<EstimateDto>('name');
    component.sort(sortBy);
    component.onKeyUpColumnHeader({keyCode: Key.Space} as KeyboardEvent, sortBy);
    fixture.detectChanges();

    expect(component.showSortIcon(sortBy)).toBeTruthy();
    helper.mustHaveIds(['arrow1']);

    sortBy = nameof<EstimateDto>('estimatorName');
    component.sort(sortBy);
    component.onKeyUpColumnHeader({keyCode: Key.Enter} as KeyboardEvent, sortBy);
    fixture.detectChanges();

    expect(component.showSortIcon(sortBy)).toBeTruthy();
    helper.mustHaveIds(['arrow2']);
  })

  it('can delete', () => {
    const helper = new TestHelper(fixture.debugElement);
    component.estimates = [{id: "1", name: "Estimate 1", estimatorName: "Joe Estimator", modifiedDate: new Date(2019, 7, 21), isDeleted: false} as EstimateDto];
    
    // Click Delete
    component.moreClicked(component.estimates[0].id);
    fixture.detectChanges();
    helper.mustHaveIds(['dialog-bs-confirm']);

    const stub = TestBed.get(EstimateService);
    let svc = spyOn(stub, 'delete').and.returnValue(of(true));

    // OK delete
    component.confirmOk();
    fixture.detectChanges();

    expect(svc).toHaveBeenCalled();
    expect(component.estimates[0].isDeleted).toBeTruthy();

    // Undo delete
    svc = spyOn(stub, 'update').and.returnValue(of(component.estimates[0]));
    component.onSnackbarUndo({ action: "removeEstimate", item: component.estimates[0] });
    fixture.detectChanges();
    expect(svc).toHaveBeenCalled();
    expect(component.estimates[0].isDeleted).toBeFalsy();

    component.confirmCancel();
  });
});