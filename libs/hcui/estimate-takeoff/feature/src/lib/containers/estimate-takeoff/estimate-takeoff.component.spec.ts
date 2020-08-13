import { HttpClientTestingModule } from '@angular/common/http/testing';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EstimateTakeoffComponent } from './estimate-takeoff.component';
import {RouterTestingModule} from '@angular/router/testing'
import { HcuiEstimateTakeoffFeatureModule } from '../../..';
import { TakeoffToolbarComponent, HcuiEstimateTakeoffUiModule } from '@hcworkspace/hcui/estimate-takeoff/ui';

describe('EstimateTakeoffComponent', () => {
  let component: EstimateTakeoffComponent;
  let fixture: ComponentFixture<EstimateTakeoffComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [EstimateTakeoffComponent ],
      imports: [ RouterTestingModule, HcuiEstimateTakeoffUiModule,HttpClientTestingModule ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
