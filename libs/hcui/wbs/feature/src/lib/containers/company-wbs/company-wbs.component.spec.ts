import { TestBed } from '@angular/core/testing';
import { CompanyWbsComponent } from './company-wbs.component';
import { MockService } from 'ng-mocks';
import { WbsCategoryGridConfig } from './configuration/wbs-category-grid-config';
import { TranslocoService } from '@ngneat/transloco';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';

describe('CompanyWbsComponent', () => {
  @Component({
    selector: 'mep-wbs-category-grid',
    standalone: true,
  })
  class WbsCategoryGridComponentStub {}

  beforeEach(() => {
    const gridConfigStub = MockService(WbsCategoryGridConfig, {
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
      imports: [CompanyWbsComponent, WbsCategoryGridComponentStub],
      providers: [
        { provide: WbsCategoryGridConfig, useValue: gridConfigStub },
        { provide: WbsGridColumnDefinition, useValue: MockService(WbsGridColumnDefinition) },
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
      .overrideComponent(CompanyWbsComponent, {
        set: {
          imports: [WbsCategoryGridComponentStub],
          schemas: [CUSTOM_ELEMENTS_SCHEMA],
          providers: [
            { provide: WbsCategoryGridConfig, useValue: gridConfigStub },
            { provide: WbsGridColumnDefinition, useValue: MockService(WbsGridColumnDefinition) },
          ],
        },
      })
      .compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(CompanyWbsComponent);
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
      {
        dataField: 'industry_test',
        caption: 'caption',
        cssClass: 'read-only-cell',
        allowSorting: false,
        allowSearch: false,
        allowFiltering: false,
      },
    ];
    const wbsCategoryGridConfig: WbsCategoryGridConfig = TestBed.inject(WbsCategoryGridConfig);
    wbsCategoryGridConfig.getGridOptions = jasmine.createSpy('getGridOptions').and.returnValue(<any>{
      columns: columns,
      editing: {
        mode: 'cell',
      },
      dataSource: <any>{},
    });

    const fixture = TestBed.createComponent(CompanyWbsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(wbsCategoryGridConfig.getGridOptions).toHaveBeenCalledTimes(1);
    expect(component.gridOptions.columns.length).toEqual(columns.length);
    expect(component.gridOptions.columns).toEqual(columns);
  });
});
