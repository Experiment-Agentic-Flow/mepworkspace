import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { UnitsRowContainerComponent } from './units-row-container.component';
import { UnitsComponent } from '../../../containers/units/units.component';
import { RouterTestingModule } from '@angular/router/testing';
import { MatIconModule } from '@angular/material/icon';
import { HttpClientModule } from '@angular/common/http';
import { TwineCommonModule } from '../../../common/twine-common.module';
import { StoreModule } from '@ngrx/store';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

xdescribe('UnitsRowContainerComponent', () => {
  let component: UnitsRowContainerComponent;
  let fixture: ComponentFixture<UnitsRowContainerComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        MatIconModule,
        FormsModule,
        HttpClientModule,
        TwineCommonModule,
        StoreModule.forRoot({})
      ],
      declarations: [UnitsRowContainerComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UnitsRowContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
