import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CompanyTagsComponent } from './company-tags.component';
import { WbsTagsGridConfig } from './configuration/wbs-tags-grid-config';
import { MockService } from 'ng-mocks';
import { Component } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { WbsTagsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { TranslocoService } from '@ngneat/transloco';

describe('CompanyTagsComponent', () => {
  @Component({
    selector: 'mep-wbs-category-grid',
    standalone: true,
  })
  class WbsCategoryGridComponentStub {}

  beforeEach(() => {
    const gridConfigStub = MockService(WbsTagsGridConfig, {
      getGridOptions: () =>
        (<any>{
          columns: [],
          editing: {
            mode: 'cell',
          },
          dataSource: <any>{},
        }) as MEPGridOptions,
    });

    TestBed.configureTestingModule({
      imports: [CompanyTagsComponent, WbsCategoryGridComponentStub],
      providers: [
        { provide: WbsTagsGridConfig, useValue: gridConfigStub },
        { provide: WbsTagsGridColumnDefinition, useValue: MockService(WbsTagsGridColumnDefinition) },
        {
          provide: TranslocoService,
          useValue: {
            translate: () => {
              return '';
            },
          },
        },
      ],
    })
      .overrideComponent(CompanyTagsComponent, {
        set: {
          imports: [WbsCategoryGridComponentStub],
          providers: [
            { provide: WbsTagsGridConfig, useValue: gridConfigStub },
            { provide: WbsTagsGridColumnDefinition, useValue: MockService(WbsTagsGridColumnDefinition) },
          ],
        },
      })
      .compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(CompanyTagsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('ngOnInit() should set the grid options', () => {
    const columns = [
      {
        dataField: 'name_test',
        caption: 'caption',
        cssClass: 'read-only-cell',
        allowSorting: false,
        allowSearch: false,
        allowFiltering: false,
      },
    ];
    const wbsCategoryGridConfig: WbsTagsGridConfig = TestBed.inject(WbsTagsGridConfig);
    wbsCategoryGridConfig.getGridOptions = jasmine.createSpy('getGridOptions').and.returnValue(<any>{
      columns: columns,
      editing: {
        mode: 'cell',
      },
      dataSource: <any>{},
    });

    const fixture = TestBed.createComponent(CompanyTagsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(wbsCategoryGridConfig.getGridOptions).toHaveBeenCalledTimes(1);
    expect(component.gridOptions.columns.length).toEqual(columns.length);
    expect(component.gridOptions.columns).toEqual(columns);
  });
});
