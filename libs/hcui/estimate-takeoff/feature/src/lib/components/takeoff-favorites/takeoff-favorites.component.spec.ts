import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffFavoritesComponent } from './takeoff-favorites.component';
import {RouterTestingModule} from '@angular/router/testing'
import { HcuiEstimateTakeoffUiModule } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('TakeoffFavoritesComponent', () => {
  let component: TakeoffFavoritesComponent;
  let fixture: ComponentFixture<TakeoffFavoritesComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TakeoffFavoritesComponent ],
      imports: [ RouterTestingModule, HcuiEstimateTakeoffUiModule, HttpClientTestingModule ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffFavoritesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
