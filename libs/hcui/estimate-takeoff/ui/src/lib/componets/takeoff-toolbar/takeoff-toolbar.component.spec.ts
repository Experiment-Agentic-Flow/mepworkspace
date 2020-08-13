import { HttpClientTestingModule } from '@angular/common/http/testing';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TakeoffToolbarComponent } from './takeoff-toolbar.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { DxToolbarModule } from 'devextreme-angular';
import { TranslocoModule } from '@ngneat/transloco';
import { AngularSvgIconModule, SvgLoader } from 'angular-svg-icon';
import { HttpClientModule } from '@angular/common/http';

describe('TakeoffToolbarComponent', () => {
  let component: TakeoffToolbarComponent;
  let fixture: ComponentFixture<TakeoffToolbarComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ TakeoffToolbarComponent ],
      imports:[TranslocoLocaleModule.init(), DxToolbarModule, TranslocoModule,   AngularSvgIconModule, HttpClientTestingModule]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
