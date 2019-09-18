import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchItemComponent } from './search-item.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TicksheetService, LicenseFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { DevExtremeModule } from 'devextreme-angular';
import { LuckinsFittingViewModel } from '../../models/luckins-fitting-view.model';

describe('SearchItemComponent', () => {
  let component: SearchItemComponent;
  let fixture: ComponentFixture<SearchItemComponent>;

  const ticksheetService: TicksheetService = <any>{
    get onItemToSearch() {
      return of();
    },
    searchBuildingData() {
      return of();
    }
  };

  const featureToggleData: any = {
    TruEst_UKLicense: true
  };

  const licenseFacadeStub = {
    get featureFlagData$() {
      return of(featureToggleData);
    }
  };

  @Component({ selector: 'mep-search', template: '' })
  class SearchStubComponent {}

  @Component({ selector: 'mep-search-buttons', template: '' })
  class SearchButtonsStubComponent {}

  @Component({ selector: 'mep-data-grid', template: '' })
  class DataGridStubComponent {}

  @Component({ selector: 'mep-item-details', template: '' })
  class ItemDetailsStubComponent {}

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, DevExtremeModule, FeatureToggleModule],
      declarations: [
        SearchItemComponent,
        SearchStubComponent,
        SearchButtonsStubComponent,
        DataGridStubComponent,
        ItemDetailsStubComponent
      ],
      providers: [
        { provide: TicksheetService, useFactory: () => ticksheetService },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render <mep-item-details> when featureFlagData$ is true', () => {
    expect(component.featureFlagData$).toBeDefined;

    const emits = [];
    component.featureFlagData$.subscribe(data => {
      emits.push(data);
    });

    expect(emits.length).toBe(1);
    expect(emits[0]).toEqual({ TruEst_UKLicense: true });

    const compiledElement = fixture.debugElement.nativeElement;
    const itemDetailsComponent = compiledElement.querySelector('mep-item-details');

    expect(itemDetailsComponent).toBeDefined();
    expect(itemDetailsComponent).not.toBe(null);
  });

  it('should set selectedItemDetails when showItemDetailsis called ', () => {
    expect(component.selectedItemDetails).toBeUndefined;

    const intialItem: LuckinsFittingViewModel = <any>{ tSIItemCode: 'code123' };
    component.showItemDetails(intialItem);

    expect(component.selectedItemDetails).toBeDefined();
    expect(component.selectedItemDetails).toEqual(intialItem);
  });
});
