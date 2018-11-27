import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PicklistCatalogComponent } from './picklist-catalog.component';
import { FittingDetail } from '@hcworkspace/persist';
import { of } from 'rxjs';

describe('PicklistCatalogComponent', () => {
  let component: PicklistCatalogComponent;
  let fixture: ComponentFixture<PicklistCatalogComponent>;
  let detail: FittingDetail;

  detail = {
    manufacturerName: 'oreo',
    fittingEntryID: null,
    fittingUnitsName: 'imperial',
    installType: 'filling',
    longDescription: 'cookies',
    materialSchedule: 'unknown',
    shortDescription: 'unknown',
    materialName: 'unknown'
  };


  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PicklistCatalogComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PicklistCatalogComponent);
    component = fixture.componentInstance;
    component.fitting = of(detail);    
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
