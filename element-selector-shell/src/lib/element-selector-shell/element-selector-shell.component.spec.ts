/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ElementSelectorShellComponent } from './element-selector-shell.component';
import { FiltersComponent } from '../filters/filters.component';
import { PropertiesTableComponent } from '../properties-table/properties-table.component';
import { TreeViewComponent } from '../tree-view/tree-view.component';
import { SharedButtonsModule } from '@contentselectorworkspacenew/shared/buttons';
import {
  DxSelectBoxModule,
  DxTreeViewModule,
  DxListModule,
  DxTooltipModule,
  DxTextBoxModule
} from 'devextreme-angular';
import { SharedLoadingScreenModule } from '@contentselectorworkspacenew/shared/loading-screen';
import { TranslateModule } from '@ngx-translate/core';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { UtilsService } from 'libs/es/util/src/lib/utils-service';

describe('ElementSelectorShellComponent', () => {
  let component: ElementSelectorShellComponent;
  let fixture: ComponentFixture<ElementSelectorShellComponent>;

  const storeMock = {
    pipe() {
      return of({
        selectablePropertiesHeader: [],
        selectablePropertiesContent: [],
        components: []
      });
    },
    dispatch() {}
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [
        ElementSelectorShellComponent,
        FiltersComponent,
        PropertiesTableComponent,
        TreeViewComponent
      ],
      imports: [
        TranslateModule.forRoot(),
        SharedButtonsModule,
        DxSelectBoxModule,
        DxTreeViewModule,
        DxListModule,
        DxTooltipModule,
        DxTextBoxModule,
        SharedLoadingScreenModule
      ],

      providers: [
        ErrorHandlerService,
        { provide: Store, useValue: storeMock },
        UtilsService
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ElementSelectorShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
