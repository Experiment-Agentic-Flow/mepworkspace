/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  DxSelectBoxModule,
  DxTreeViewModule,
  DxListModule,
  DxTooltipModule,
  DxTextBoxModule
} from 'devextreme-angular';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { using } from 'jasmine-test-cases';

import { ElementSelectorShellComponent } from './element-selector-shell.component';
import { FiltersComponent } from '../filters/filters.component';
import { PropertiesTableComponent } from '../properties-table/properties-table.component';
import { TreeViewComponent } from '../tree-view/tree-view.component';
import { UtilsService } from '@contentselectorworkspacenew/es/util';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import { SharedButtonsModule } from '@contentselectorworkspacenew/shared/buttons';
import { SharedLoadingScreenModule } from '@contentselectorworkspacenew/shared/loading-screen';
import { ErrorHandlerService } from '@contentselectorworkspacenew/shared/error';

describe('ElementSelectorShellComponent', () => {
  let component: ElementSelectorShellComponent;
  let fixture: ComponentFixture<ElementSelectorShellComponent>;
  let errorService: ErrorHandlerService;

  const storeMock = {
    pipe() {
      return of({
        selectablePropertiesHeader: [],
        selectablePropertiesContent: [],
        components: []
      });
    },
    dispatch() { }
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
        TranslocoTestingModule,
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
        UtilsService,
        {
          provide: 'msdsApiUrl',
          useValue: ''
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ElementSelectorShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    errorService = TestBed.get(ErrorHandlerService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('check primary text button with value', () => {
    UserConfig.trimbleId = 'test';

    (component as any).setPrimaryButtonText();

    expect(component.primaryButtonTextName).toEqual('edit');
  });

  it('check primary text button without value', () => {
    UserConfig.trimbleId = null;

    (component as any).setPrimaryButtonText();

    expect(component.primaryButtonTextName).not.toEqual('edit');
  });

  using
    .cases([null, 'flowpath', 'draw'], [null, null, 'place'])
    .it('1', (trimbleID, category, expectedResult) => {
      UserConfig.trimbleId = trimbleID;
      UserConfig.category = category;

      (component as any).setPrimaryButtonText();

      expect(component.primaryButtonTextName).toEqual(expectedResult);
    });

  it('unsubscribes when destroyed', () => {
    const spyTrimbleId = spyOn(
      component.trimbleIdSub,
      'unsubscribe'
    ).and.callThrough();
    const spySelPropSub = spyOn(
      component.selPropsSub,
      'unsubscribe'
    ).and.callThrough();

    component.ngOnDestroy();

    expect(spyTrimbleId).toHaveBeenCalledTimes(1);
    expect(spySelPropSub).toHaveBeenCalledTimes(1);
  });

  it('when subscribe is null', () => {
    component.trimbleIdSub = null;
    component.selPropsSub = null;
    component.ngOnDestroy();

    expect(component.trimbleIdSub).toBeNull();
    expect(component.selPropsSub).toBeNull();
  });

  it('check if there is content or not', () => {
    spyOn((component as any).storeTrimbleId, 'pipe').and.returnValue(of(null));

    component.ngOnInit();

    expect(component.enablePrimaryButton).toEqual(false);
  });
});
