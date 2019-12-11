/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { TranslateService } from '@ngx-translate/core';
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
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import { using } from 'jasmine-test-cases';
import { UtilsService } from '@contentselectorworkspacenew/es/util';

describe('ElementSelectorShellComponent', () => {
  let component: ElementSelectorShellComponent;
  let fixture: ComponentFixture<ElementSelectorShellComponent>;
  let translateService: TranslateService;
  let errorService: ErrorHandlerService;
  let spyUse: jasmine.Spy;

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
        UtilsService,
        {
          provide: 'msdsApiUrl',
          useValue:
            'https://stg-mepschemadataservice.mepdevelopment.com/api/v1/'
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ElementSelectorShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    translateService = TestBed.get(TranslateService);
    errorService = TestBed.get(ErrorHandlerService);
    spyUse = spyOn(translateService, 'use').and.callThrough();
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

  it('should use default language', () => {
    spyOn(translateService, 'getBrowserLang').and.returnValue('fr');

    fixture = TestBed.createComponent(ElementSelectorShellComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(spyUse).toHaveBeenCalledWith(translateService.getDefaultLang());
  });

  it('check if there is content or not', () => {
    spyOn((component as any).storeTrimbleId, 'pipe').and.returnValue(of(null));

    component.ngOnInit();

    expect(component.enablePrimaryButton).toEqual(false);
  });
});
