import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from "@angular/router/testing"
import { WbsSettingsComponent } from './wbs-settings.component';
import { TwineCommonModule } from "../../../common/twine-common.module";
import {WbsSettingsLevelComponent } from '../wbs-settings/wbs-settings-level/wbs-settings-level.component';
import { FormsModule } from '@angular/forms';
import { WbsTypeVM } from 'apps/twineui/src/app/viewModel/wbstype';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TwinePersistConfigService } from 'libs/twine-persist/src/lib/config/services/twine-persist-config.service';
import { of } from 'rxjs';
import { StoreModule,Store } from '@ngrx/store';
import { SystemwbsesFacade, WbsItemsFacade } from '@hcworkspace/twine-persist';
import { WbsComponent } from '../../../containers/wbs/wbs.component';
import { WbsItemRowComponent } from '../wbs-item-row/wbs-item-row.component';
import { WbsItemsContainerComponent } from '../wbs-items-container/wbs-items-container.component';

describe('WbssettingsComponent', () => {
  let component: WbsSettingsComponent;
  let fixture: ComponentFixture<WbsSettingsComponent>;

  beforeEach(async(() => {
    const systemWbsesFacadeStub = <any>{
      get allSystemWbses$() {
        return of([]);
      },
      loadAllSystemWbses(){} 
    };

    const wbsItemsFacadeStub = <any>{
      get allWbsItems$() {
        return of([]);
      },

      loadAll() {}
    };

    TestBed.configureTestingModule({
      imports: [TwineCommonModule,RouterTestingModule,FormsModule,HttpClientTestingModule,StoreModule.forRoot({})],
      declarations: [ WbsSettingsComponent,WbsSettingsLevelComponent,WbsComponent,WbsItemRowComponent,WbsItemsContainerComponent ],
      providers: [
        { provide: Store },
        { provide: SystemwbsesFacade, useFactory: () => systemWbsesFacadeStub },
        { provide: WbsItemsFacade, useFactory: () => wbsItemsFacadeStub }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WbsSettingsComponent);
    component = fixture.componentInstance;
    component.wbsType = new WbsTypeVM();
    component.wbsType.name = "Test";
    component.wbsType.id = "1";
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
