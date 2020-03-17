import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchItemComponent } from './search-item.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { LicenseFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { Component, Input } from '@angular/core';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { DevExtremeModule } from 'devextreme-angular';
import { LuckinsFittingViewModel } from '../../models/luckins-fitting-view.model';
import { ContentDataService } from '../../services/content-data.service';
import { ContentDataFacade } from '../../+state/content-data.facade';

describe('SearchItemComponent', () => {
  let component: SearchItemComponent;
  let fixture: ComponentFixture<SearchItemComponent>;

  const featureToggleData: any = {
    TruEst_UKLicense: true
  };

  const licenseFacadeStub = {
    get featureFlagData$() {
      return of(featureToggleData);
    }
  };

  const contentDataFacadeStub = {
    clearSelectedId() {}
  };

  const contentDataService: ContentDataService = <any>{
    showNoItemDetails() {
      return of();
    }
  };

  @Component({ selector: 'mep-search', template: '' })
  class SearchStubComponent {}

  @Component({ selector: 'mep-search-buttons', template: '' })
  class SearchButtonsStubComponent {}

  @Component({ selector: 'mep-data-grid', template: '' })
  class DataGridStubComponent {}

  @Component({ selector: 'mep-item-details', template: '' })
  class ItemDetailsStubComponent {
    @Input() selectedItemDetails;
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
        { provide: ContentDataService, useFactory: () => contentDataService },
        { provide: ContentDataFacade, useFactory: () => contentDataFacadeStub },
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

  it('should set selectedItemDetails and set showNoItemDetails to false when showItemDetails is called ', () => {
    expect(component.selectedItemDetails).toBeUndefined;

    const intialItem: LuckinsFittingViewModel = <any>{ tsiItemCode: 'code123' };
    const service = TestBed.get(ContentDataService);
    const noItemDetailsSpy = spyOn(service, 'showNoItemDetails');

    component.showItemDetails(intialItem);

    expect(component.selectedItemDetails).toBeDefined();
    expect(component.selectedItemDetails).toEqual(intialItem);
    expect(noItemDetailsSpy).toHaveBeenCalledWith(false);
  });

  it('should set showNoItemDetails to true when showItemDetails is called and tsiItemCode is null', () => {
    expect(component.selectedItemDetails).toBeUndefined;

    const intialItem: LuckinsFittingViewModel = <any>{ tsiItemCode: null };
    const service = TestBed.get(ContentDataService);
    const facade = TestBed.get(ContentDataFacade);
    const noItemDetailsSpy = spyOn(service, 'showNoItemDetails');
    const contentDataSpy = spyOn(facade, 'clearSelectedId');

    component.showItemDetails(intialItem);

    expect(noItemDetailsSpy).toHaveBeenCalledWith(true);
    expect(contentDataSpy).toHaveBeenCalled();
  });
});
