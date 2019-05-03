import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { LibrariesComponent } from './libraries.component';
import { HttpClientModule } from '@angular/common/http';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { CostLibrariesComponent } from '../components/costlibraries/costlibraries.component';
import { TwineCommonModule } from '../common/twine-common.module';
import { Store, StoreModule } from '@ngrx/store';

import { CostLibrariesFacade, SystemwbsesFacade } from '@hcworkspace/twine-persist';
import { ViewCostLibrariesComponent } from '../viewcostlibraries/viewcostlibraries.component';
import { costLibrariesFacadeStub } from '../viewcostlibraries/viewcostlibraries.component.spec';

describe(LibrariesComponent.name, () => {
  let component: LibrariesComponent;
  let fixture: ComponentFixture<LibrariesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [LibrariesComponent, CostLibrariesComponent,ViewCostLibrariesComponent],
      imports: [RouterTestingModule, BrowserModule, FormsModule, HttpClientModule, TwineCommonModule, StoreModule.forRoot({})],
      providers: [{ provide: Store }, {provide: CostLibrariesFacade,  useFactory: () => costLibrariesFacadeStub}, { provide: SystemwbsesFacade }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LibrariesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
