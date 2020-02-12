import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from "@angular/material/icon";
import { RouterTestingModule } from '@angular/router/testing';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { TranslocoTestingModule } from "@ngneat/transloco";
import { TranslocoLocaleModule } from "@ngneat/transloco-locale";
import { TestHelper } from "../../../../../twine-libraries/src/test/TestHelper";

import { EstimatesComponent } from './estimates.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { EstimateService } from 'libs/twine-persist/src/lib/estimates/services/estimate.service';
import { EstimateDto, CreateEstimateDto } from "apps/twineui/src/app/dto/estimate-dto";

class EstimateServiceStub {
  get(): EstimateDto[] {
    return this.estimates;
  }

  add(value: CreateEstimateDto): EstimateDto {
    const dto = new EstimateDto(value.name, "Me", new Date(Date.now()));
    this.estimates.push(dto);
    return dto;
  }

  delete(id: string): EstimateDto {
    const dto = this.estimates.find(es => es.id == id);
    dto.isDeleted = true;
    return dto;
  }

  restore(id: string): EstimateDto {
    const dto = this.estimates.find(es => es.id == id);
    dto.isDeleted = false;
    return dto;
  }

  estimates: EstimateDto[] = [];
}

describe('EstimatesComponent', () => {
  let component: EstimatesComponent;
  let fixture: ComponentFixture<EstimatesComponent>;

  beforeEach(async(() => {
    const estimateServiceStub = new EstimateServiceStub();

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, FormsModule, MatIconModule, TwineCommonModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations: [EstimatesComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: EstimateService, useFactory: () => estimateServiceStub }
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
    const stub = TestBed.get(EstimateService);
    stub.add({name: "Estimate 1"} as CreateEstimateDto);
    
    fixture.detectChanges();
    helper.mustHaveIds(['arrow3']);

    component.sort('name');
    fixture.detectChanges();

    expect(component.showSortIcon('name')).toBeTruthy();
    helper.mustHaveIds(['arrow1']);
  })
});