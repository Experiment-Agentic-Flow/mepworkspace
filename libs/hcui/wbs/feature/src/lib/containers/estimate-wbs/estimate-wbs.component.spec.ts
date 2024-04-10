import { TestBed } from '@angular/core/testing';
import { EstimateWbsComponent } from './estimate-wbs.component';
import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockService } from 'ng-mocks';
import { EstimateWbsCategoryGridConfig } from './configuration/estimate-wbs-category-grid-config';
import { WbsGridColumnDefinition } from '@hcworkspace/shared/estimating/wbs/feature';
import { TRANSLOCO_SCOPE, TranslocoService } from '@ngneat/transloco';
import { BehaviorSubject } from 'rxjs';
import { CommonModule } from '@angular/common';

describe('EstimateWbsComponent', () => {
  @Component({
    selector: 'mep-wbs-category-grid',
    standalone: true,
  })

  class WbsCategoryGridComponentStub { }

  beforeEach(() => {
    const gridConfigStub = MockService(EstimateWbsCategoryGridConfig, {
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
      imports: [
        EstimateWbsComponent,
        WbsCategoryGridComponentStub
      ],
      providers: [
        { provide: EstimateWbsCategoryGridConfig, useValue: gridConfigStub },
        { provide: WbsGridColumnDefinition, useValue: MockService(WbsGridColumnDefinition) },
        {
          provide: TranslocoService,
          useValue: {
            translate: () => {
              return '';
            },
            selectTranslate: () => {
              return new BehaviorSubject('abc');
            },
          },
        },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: 'wbs',
          },
          multi: true,
        },
      ],
    })
      .overrideComponent(EstimateWbsComponent, {
        set: {
          imports: [WbsCategoryGridComponentStub, CommonModule],
          schemas: [CUSTOM_ELEMENTS_SCHEMA],
          providers: [
            { provide: EstimateWbsCategoryGridConfig, useValue: gridConfigStub },
            { provide: WbsGridColumnDefinition, useValue: MockService(WbsGridColumnDefinition) },
          ],
        },
      })
      .compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(EstimateWbsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should set the grid options', () => {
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
    const wbsCategoryGridConfig: EstimateWbsCategoryGridConfig = TestBed.inject(EstimateWbsCategoryGridConfig);
    wbsCategoryGridConfig.getGridOptions = jasmine.createSpy('getGridOptions').and.returnValue(<any>{
      columns: columns,
      editing: {
        mode: 'cell',
      },
      dataSource: <any>{},
    });

    const fixture = TestBed.createComponent(EstimateWbsComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(wbsCategoryGridConfig.getGridOptions).toHaveBeenCalledTimes(1);
    expect(component.gridOptions.columns.length).toEqual(columns.length);
    expect(component.gridOptions.columns).toEqual(columns);
  });

  it('openSelectedCategory should ', () => {
    const consoleLogSpy = spyOn(console, 'log');

    const fixture = TestBed.createComponent(EstimateWbsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const selectedCategory = { id: '1', name: 'Area', treeName: 'wbs3', forestId: 'f1' };
    component.openSelectedCategory(selectedCategory);

    expect(consoleLogSpy).toHaveBeenCalledWith('Opening category:', selectedCategory);
  });
});
