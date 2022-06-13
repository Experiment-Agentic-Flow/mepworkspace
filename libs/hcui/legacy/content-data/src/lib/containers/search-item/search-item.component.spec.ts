import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { SearchItemComponent } from './search-item.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { Component, Input } from '@angular/core';
import { FeatureToggleModule } from 'ngx-feature-toggle';
import { DevExtremeModule } from 'devextreme-angular';
import { ContentDataService } from '../../services/content-data.service';
import { ContentDataFacade } from '../../+state/content-data.facade';
import { StateService } from '../../application-services/state.service';
import { LuckinsFittingViewModel } from '@hcworkspace/shared/content-providers/luckins/data-access';

describe('SearchItemComponent', () => {
  let component: SearchItemComponent;
  let fixture: ComponentFixture<SearchItemComponent>;

  const contentDataStateServiceStub = <any>{
    isEUContent$: of(),
  };

  const contentDataFacadeStub = {
    clearSelectedId() {},
  };

  const contentDataService: ContentDataService = <any>{
    showNoItemDetails() {
      return of();
    },
  };

  @Component({ selector: 'mep-search', template: '' })
  class SearchStubComponent {}

  @Component({ selector: 'mep-search-buttons', template: '' })
  class SearchButtonsStubComponent {}

  @Component({ selector: 'mep-data-grid', template: '' })
  class DataGridStubComponent {}

  @Component({ selector: 'mep-luckins-item-details', template: '' })
  class ItemDetailsStubComponent {
    @Input() selectedItemDetails;
  }

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        imports: [HttpClientTestingModule, DevExtremeModule, FeatureToggleModule],
        declarations: [
          SearchItemComponent,
          SearchStubComponent,
          SearchButtonsStubComponent,
          DataGridStubComponent,
          ItemDetailsStubComponent,
        ],
        providers: [
          { provide: ContentDataService, useFactory: () => contentDataService },
          { provide: ContentDataFacade, useFactory: () => contentDataFacadeStub },
          { provide: StateService, useFactory: () => contentDataStateServiceStub },
        ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(SearchItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render <mep-luckins-item-details> when isEUContent is true', () => {
    fixture = TestBed.createComponent(SearchItemComponent);
    component = fixture.componentInstance;
    component.isEUContent$ = of(true);
    fixture.detectChanges();

    const compiledElement = fixture.debugElement.nativeElement;
    const itemDetailsComponent = compiledElement.querySelector('mep-luckins-item-details');

    expect(itemDetailsComponent).toBeDefined();
    expect(itemDetailsComponent).not.toEqual(null);
  });

  it('should not render <mep-luckins-item-details> when isEUContent is false', () => {
    fixture = TestBed.createComponent(SearchItemComponent);
    component = fixture.componentInstance;
    component.isEUContent$ = of(false);
    fixture.detectChanges();

    const compiledElement = fixture.debugElement.nativeElement;
    const itemDetailsComponent = compiledElement.querySelector('mep-luckins-item-details');

    expect(itemDetailsComponent).toBeDefined();
    expect(itemDetailsComponent).toEqual(null);
  });

  it('should set selectedItemDetails and set showNoItemDetails to false when showItemDetails is called ', () => {
    expect(component.selectedItemDetails).toBeUndefined;

    const intialItem: LuckinsFittingViewModel = <any>{ tsiItemCode: 'code123' };
    const service = TestBed.inject(ContentDataService);
    const noItemDetailsSpy = spyOn(service, 'showNoItemDetails');

    component.showItemDetails(intialItem);

    expect(component.selectedItemDetails).toBeDefined();
    expect(component.selectedItemDetails).toEqual(intialItem);
    expect(noItemDetailsSpy).toHaveBeenCalledWith(false);
  });

  it('should set showNoItemDetails to true when showItemDetails is called and tsiItemCode is null', () => {
    expect(component.selectedItemDetails).toBeUndefined;

    const intialItem: LuckinsFittingViewModel = <any>{ tsiItemCode: null };
    const service = TestBed.inject(ContentDataService);
    const facade = TestBed.inject(ContentDataFacade);
    const noItemDetailsSpy = spyOn(service, 'showNoItemDetails');
    const contentDataSpy = spyOn(facade, 'clearSelectedId');

    component.showItemDetails(intialItem);

    expect(noItemDetailsSpy).toHaveBeenCalledWith(true);
    expect(contentDataSpy).toHaveBeenCalled();
  });
});
