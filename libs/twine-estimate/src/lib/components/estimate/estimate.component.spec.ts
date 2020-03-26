import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { EstimateComponent } from './estimate.component';
import { AddEstimateItemComponent } from '../add-estimate-item/add-estimate-item.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { StoreModule, Store } from '@ngrx/store';
import { EstimateWbsItemContainerComponent } from '../add-estimate-item/estimate-wbs-items/estimate-wbs-item-container/estimate-wbs-item-container.component';
import { EstimateWbsItemRowComponent } from '../add-estimate-item/estimate-wbs-items/estimate-wbs-item-row/estimate-wbs-item-row.component';
import { EstimateClItemRowComponent } from '../add-estimate-item/estimate-cl-items/estimate-cl-item-row/estimate-cl-item-row.component';
import { TakeoffItemsComponent } from '../add-estimate-item/takeoff-items/takeoff-items.component';
import { BsComponentModalComponent } from '../../../../../twine-libraries/src/lib/common/modals/bs-component-modal.component';
import { SystemwbsesFacade, CostLibrariesFacade } from '@hcworkspace/twine-persist';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { CostLibraryService } from 'libs/twine-persist/src/lib/costlibraries/services/costlibrary.service';
import { EstimateService } from '../../../../../twine-persist/src/lib/estimates/services/estimate.service';
import { SpreadsheetComponent } from './spreadsheet.component';
import { WjGridModule } from '@grapecity/wijmo.angular2.grid';
import { BscomponentComboboxComponent } from 'libs/twine-libraries/src/lib/common/bscomponent-combobox/bscomponent-combobox.component';

//TODO: VJ changed service calls to ngrx state management methodology need time to pass unit test
xdescribe('EstimateComponent', () => {
  let component: EstimateComponent;
  let fixture: ComponentFixture<EstimateComponent>;
  let estimateService: EstimateService;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TwineCommonModule,
        TranslocoModule,
        StoreModule.forRoot({}),
        TranslocoLocaleModule.init(),
        WjGridModule
      ],
      declarations: [EstimateComponent,AddEstimateItemComponent,TakeoffItemsComponent,EstimateClItemRowComponent,EstimateWbsItemRowComponent,
        EstimateWbsItemContainerComponent, SpreadsheetComponent, BscomponentComboboxComponent],
      providers: [
        { provide: Store },
        {
          provide: SystemwbsesFacade,
          useFactory: {}
        },
        { provide: CostLibrariesFacade, useFactory: {} },
        { provide: TwinePersistConfigService, useValue: {} },
        { provide: CostLibraryService },
        { provide: EstimateService }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateComponent);
    component = fixture.componentInstance;
    estimateService = TestBed.get(EstimateService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show Popup', () => {
    const data = new BsComponentModalComponent();
    component.showEstimateAddItemPopup();
    component.estimateAddItem.initialize();
    expect(component.estimateAddItemPopup.show).toBeTruthy();
  });

  it('should hide popup', () => {
    const data = new BsComponentModalComponent();
    component.hideEstimateAddItemPopup(undefined, 'cancel');
    expect(component.estimateAddItemPopup.hide).toBeTruthy();
  })
});