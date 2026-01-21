/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SysqueTabComponent } from './sysque-tab.component';
import { SysqueTabModel } from '../../models/sysque-tab-model';
import { CurateSearchComponent } from '../../../../../../toolbelt/feature/src/lib/components/add-fitting-tab/curate-search/curate-search.component';
import { FittingTreeViewComponent } from '../../../../../../toolbelt/feature/src/lib/components/add-fitting-tab/fitting-tree-view/fitting-tree-view.component';
import { CommonModule } from '@angular/common';
import { MockComponent, MockDirective } from 'ng-mocks';
import { DxTabPanelComponent, DxTemplateDirective } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('SysqueTabComponent', () => {
  let component: SysqueTabComponent;
  let fixture: ComponentFixture<SysqueTabComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ CommonModule ],
      declarations: [SysqueTabComponent, MockComponent(DxTabPanelComponent), MockDirective(DxTemplateDirective)],
      schemas: [ CUSTOM_ELEMENTS_SCHEMA ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SysqueTabComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update the content when a new value is set', () => {
    const newContent: SysqueTabModel[] = [
      { name: 'test', component: CurateSearchComponent, inputs: null },
      { name: 'test', component: FittingTreeViewComponent, inputs: null },
    ];
    component.content = newContent;
    expect(component.content).toEqual(newContent);
  });
});
