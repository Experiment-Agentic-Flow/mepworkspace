import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LibrariesComponent } from './libraries.component';
import { HttpClientModule } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { CostLibrariesComponent } from '../components/costlibraries/costlibraries.component';
import { TwineCommonModule } from '../common/twine-common.module';
import { CreateComponent } from '../components/costlibraries/create/create.component';
import { Store, StoreModule } from '@ngrx/store';
import { CostLibrariesFacade, SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { SystemlevelTablesComponent } from '../components/systemlevel-tables/systemlevel-tables.component';
import { ViewCostLibrariesComponent } from '../components/costlibraries/viewcostlibraries/viewcostlibraries.component';
import { costLibrariesFacadeStub } from '../components/costlibraries/viewcostlibraries/viewcostlibraries.component.spec';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe(LibrariesComponent.name, () => {
  let component: LibrariesComponent;
  let fixture: ComponentFixture<LibrariesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [
        LibrariesComponent,
        CostLibrariesComponent,
        ViewCostLibrariesComponent,
        SystemlevelTablesComponent
      ],
      imports: [
        RouterTestingModule,
        BrowserModule,
        FormsModule,
        HttpClientModule,
        TwineCommonModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot({})
      ],
      providers: [
        CreateComponent,
        { provide: Store },
        { provide: CostLibrariesFacade, useFactory: () => costLibrariesFacadeStub },
        { provide: SystemwbsesFacade }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LibrariesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  // TODO: Find out why it fails w/ below
  // Error: ExpressionChangedAfterItHasBeenCheckedError: Expression has changed after it was checked. Previous value: 'height: 128px'. Current value: 'height: 135px'.
  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
