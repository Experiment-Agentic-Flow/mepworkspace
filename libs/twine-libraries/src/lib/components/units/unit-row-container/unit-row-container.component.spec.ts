import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UnitRowContainerComponent } from './unit-row-container.component';
import { UnitComponent } from '../../../containers/units/unit.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { HttpClientModule } from '@angular/common/http';
import { TwineCommonModule } from '../../../common/twine-common.module';

import { StoreModule, Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UnitRowExpandedComponent } from '../unit-row-expanded/unit-row-expanded.component';
import { UnitsFacade } from '@hcworkspace/twine-persist';
import { of } from 'rxjs';

xdescribe('UnitsRowContainerComponent', () => {
  let component: UnitRowContainerComponent;
  let fixture: ComponentFixture<UnitRowContainerComponent>;

  beforeEach(async(() => {
    const unitsFacadeStub = <any>{
      get allUnits$() {
        return of([]);
      },
      get createdId$() {
        return of([]);
      },

      loaded$() { },
      createUnit: () => { },
      editUnit: () => { }
    };
    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TwineCommonModule,
        StoreModule.forRoot({})
      ],
      declarations: [UnitRowContainerComponent,UnitRowExpandedComponent],
      providers: [{provide: Store}, {provide: UnitsFacade, useFactory: () => unitsFacadeStub }]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UnitRowContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
