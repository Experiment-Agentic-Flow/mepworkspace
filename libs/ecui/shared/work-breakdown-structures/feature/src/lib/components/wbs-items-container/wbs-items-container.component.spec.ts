import { HttpClientModule } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { CostLibraryConfig, SystemwbsesFacade } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { EstimatesConfig } from '@hcworkspace/ecui/shared/estimates/data-access';
import { UnitRepository } from "@hcworkspace/ecui/shared/units/data-access";
import { BsConfirmModalComponent, BsSimpleModalComponent, MoreMenuComponent, PrimaryButtonComponent, TextInputComponent, TextInputErrorComponent } from '@hcworkspace/ecui/ui-common';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Store, StoreModule } from '@ngrx/store';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { WbsItemsFacade } from '../../../../../data-access/src/lib/+state/wbs-items.facade';
import { WorkBreakdownStructuresConfig } from '../../../../../data-access/src/lib/config/work-breakdown-structures.config';
import { EditingWbsRow } from '../../../../../data-access/src/lib/models/wbs-model';
import { WbsServiceStub } from '../../../../../data-access/src/lib/services/wbs.service.spec';
import { WbsComponent } from '../../containers/wbs/wbs.component';
import { WbsItemRowComponent } from '../wbs-item-row/wbs-item-row.component';
import { WbsSettingsLevelComponent } from '../wbs-settings/wbs-settings-level/wbs-settings-level.component';
import { WbsSettingsComponent } from '../wbs-settings/wbs-settings.component';
import { WbsItemsContainerComponent } from './wbs-items-container.component';

const config: EstimatesConfig = <any>{ estimateURI: 'https://dev-estimateTest' };

describe('WbsItemsContainerComponent', () => {
  let component: WbsItemsContainerComponent;
  let fixture: ComponentFixture<WbsItemsContainerComponent>;

  const unitRepositoryStub = <any>{
    getUnits: () => {
      return of([]);
    }
  };  

  beforeEach(async() => {
    const wbsItemsFacadeStub = <any>{
      get getCreated$() {
        return of(undefined);
      },
      get createdId$() {
        return of(undefined);
      },
      get getUpdated$() {
        return of(undefined);
      },
      clearCreatedWbsItem: () => {},
      clearUpdatedWbsItem: () => {}
    };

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
        { provide: WbsItemsFacade, useFactory: () => wbsItemsFacadeStub },
        WbsServiceStub.provide(),
        { provide: SystemwbsesFacade },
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
    component.setLevel = new EditingWbsRow();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();

    // else part for code coverage
    component.setLevel = null;
  });

  it('should emit loader status for checking wbs in use', () => {
    spyOn(component.wbsDelete, 'emit');
    component.deleteAlert({ showLoader: true });
    expect(component.wbsDelete.emit).toHaveBeenCalled();
  });
});
