import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchItemComponent } from './search-item.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TicksheetService, LicenseFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { Component, Input } from '@angular/core';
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
  class DataGridStubComponent {
    @Input() displayGridSpinner$;
    @Input() noDataGridText$;
  }

  @Component({ selector: 'mep-item-details', template: '' })
  class ItemDetailsStubComponent {
    @Input() displayDetailsSpinner$;
    @Input() noDataDetailsText$;
  }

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
      ]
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

    const intialItem: LuckinsFittingViewModel = <any>{tSIItemCode:"code123"};
    component.showItemDetails(intialItem);

    expect(component.selectedItemDetails).toBeDefined();
    expect(component.selectedItemDetails).toEqual(intialItem);
  });
  
  it('should set setNoDataTextGrid$', () => {
    const noDataText = "spinner text";

    component.getDataText(noDataText);

    let emits = [];
    component.setNoDataGridText$.subscribe(text =>
      emits.push(text)
    );
    expect(emits.length).toBe(1);
    expect(noDataText).toEqual(emits[0]);
  });

  it('should set setNoDataTextDetails$', () => {
    const noDataText = "spinner text";

    component.getDataTextDetails(noDataText);

    let emits = [];
    component.setNoDataDetailsText$.subscribe(text =>
      emits.push(text)
    );
    expect(emits.length).toBe(1);
    expect(noDataText).toEqual(emits[0]);
  });

  it('should set showSpinnerGrid$', () => {
    const isDisplayed = true;

    component.getSpinnerState(isDisplayed);

    let emits = [];
    component.showGridSpinner$.subscribe(state =>
      emits.push(state)
    );
    expect(emits.length).toBe(1);
    expect(isDisplayed).toEqual(emits[0]);
  });

  it('should set showSpinnerDetails$', () => {
    const isDisplayed = true;

    component.getDetailsSpinnerState(isDisplayed);

    let emits = [];
    component.showDetailsSpinner$.subscribe(state =>
      emits.push(state)
    );
    expect(emits.length).toBe(1);
    expect(isDisplayed).toEqual(emits[0]);
  });
});
