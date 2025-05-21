import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { EstimatesConfig } from '@hcworkspace/ecui/shared/estimates/data-access';
import { UnitRepository } from "@hcworkspace/ecui/shared/units/data-access";
import { BsConfirmModalComponent, BsSimpleModalComponent, MoreMenuComponent, PrimaryButtonComponent, TextInputComponent, TextInputErrorComponent } from '@hcworkspace/ecui/ui-common';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { WorkBreakdownStructuresConfig } from '../../../../../data-access/src/lib/config/work-breakdown-structures.config';
import { EditingWbsRow } from '../../../../../data-access/src/lib/models/wbs-model';
import { WbsComponent } from '../../containers/wbs/wbs.component';
import { WbsItemRowComponent } from '../wbs-item-row/wbs-item-row.component';
import { WbsSettingsLevelComponent } from '../wbs-settings/wbs-settings-level/wbs-settings-level.component';
import { WbsSettingsComponent } from '../wbs-settings/wbs-settings.component';
import { WbsItemsContainerComponent } from './wbs-items-container.component';
import { WbsHierarchy, WbsItem } from '@hcworkspace/ecui/shared/work-breakdown-structures/data-access';

const config: EstimatesConfig = <any>{ estimateURI: 'https://dev-estimateTest' };

describe('WbsItemsContainerComponent', () => {
  let component: WbsItemsContainerComponent;
  let fixture: ComponentFixture<WbsItemsContainerComponent>;
  let wbsHierarchy = WbsHierarchy.createSimpleHierarchy("wh1");
  
  const unitRepositoryStub = <any>{
    getUnits: () => {
      return of([]);
    }
  };  

  beforeEach(async() => {

    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        HttpClientModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({})
      ],
      declarations: [
        WbsComponent,
        WbsItemsContainerComponent,
        WbsItemRowComponent,
        WbsSettingsComponent,
        WbsSettingsLevelComponent, 
        MockComponent(MoreMenuComponent),
        TextInputComponent, TextInputErrorComponent, BsSimpleModalComponent, BsConfirmModalComponent, PrimaryButtonComponent,
      ],
      providers: [
        { provide: Store },
        { provide: CostLibraryConfig, useValue: { costLibraryURI: 'http://localhost:60888/wbs' } },
        { provide: WorkBreakdownStructuresConfig, useValue: { wbsURI: 'http://localhost:60888/wbs' } },
        { provide: UnitRepository, useFactory: () => unitRepositoryStub },        
        { provide: EstimatesConfig, useFactory: () => config }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsItemsContainerComponent);
    component = fixture.componentInstance;
    component.wbsItemRow = new EditingWbsRow(wbsHierarchy.wbsTypes[0].wbsItems[0]);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();

    // else part for code coverage
    component.wbsItemRow = null;
  });

  it('should emit loader status for checking wbs in use', () => {
    spyOn(component.wbsDelete, 'emit');
    component.deleteAlert({ showLoader: true });
    expect(component.wbsDelete.emit).toHaveBeenCalled();
  });
});
