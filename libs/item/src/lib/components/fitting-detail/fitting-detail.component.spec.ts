import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FittingDetailComponent } from './fitting-detail.component';
import { DevExtremeModule } from 'devextreme-angular';
import { of } from 'rxjs';
import { FittingDetail } from '@hcworkspace/persist';

describe('FittingDetailComponent', () => {
  let component: FittingDetailComponent;
  let fixture: ComponentFixture<FittingDetailComponent>;
  let detail: FittingDetail;

  detail = {
    manufacturerName: 'oreo',
    fittingEntryID: null,
    fittingUnitsName: 'US customary units',
    installType: 'filling',
    longDescription: 'cookies',
    materialSchedule: 'unknown',
    shortDescription: 'unknown',
    materialName: 'unknown',
    sizes: [],
    sizesString: [],
    product: null
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevExtremeModule],
      declarations: [ FittingDetailComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FittingDetailComponent);
    component = fixture.componentInstance;
    component.fittingDetail = of(detail);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
