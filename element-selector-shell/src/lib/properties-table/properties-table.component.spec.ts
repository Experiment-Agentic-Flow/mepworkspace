/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { PropertiesTableComponent } from './properties-table.component';
import { of, pipe } from 'rxjs';
import { Store } from '@ngrx/store';
import { TranslateModule } from '@ngx-translate/core';
import {
  DxListModule,
  DxTextBoxModule,
  DxTooltipModule
} from 'devextreme-angular';
import { By } from '@angular/platform-browser';
import { using } from 'jasmine-test-cases';

import * as util from '@contentselectorworkspacenew/es/util';
import { UtilsService } from 'libs/es/util/src/lib/utils-service';
import { SharedLoadingScreenModule } from 'libs/shared/loading-screen/src/lib/shared-loading-screen.module';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('PropertiesTableComponent', () => {
  let component: PropertiesTableComponent;
  let fixture: ComponentFixture<PropertiesTableComponent>;

  const storeMock = {
    select() {
      return of({
        selectablePropertiesHeader: [],
        selectablePropertiesContent: [],
        components: []
      });
    },
    pipe() {
      return of({
        selectablePropertiesHeader: [],
        selectablePropertiesContent: [],
        components: []
      });
    }
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslateModule.forRoot(),
        DxListModule,
        DxTextBoxModule,
        DxTooltipModule,
        SharedLoadingScreenModule,
        HttpClientTestingModule
      ],
      declarations: [PropertiesTableComponent],
      providers: [{ provide: Store, useValue: storeMock }, UtilsService]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PropertiesTableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    console.log('PROPERTIES TABLE');
    expect(component).toBeTruthy();
  });
});
