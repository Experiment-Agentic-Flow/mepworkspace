import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';

import { SchemaManagementGridComponent } from './schema-management-grid.component';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('SchemaManagementGridComponent', () => {
  let component: SchemaManagementGridComponent;
  let fixture: ComponentFixture<SchemaManagementGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      declarations: [SchemaManagementGridComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(SchemaManagementGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should clear the filter for tree list', () => {
    component.datagrid = { instance: { clearFilter() {} } } as any;
    const selectItemSpy = spyOn(component.datagrid.instance, 'clearFilter');
    spyOn(component, 'clearFilters').and.callThrough();
    component.clearFilters();
    expect(component.clearFilters).toHaveBeenCalled();
    expect(selectItemSpy).toHaveBeenCalled();
  });

  describe('clear filter button behaviour', () => {
    const cases = [
      {
        data: { component: { getCombinedFilter() {} } } as any,
        expected: false,
      },
      {
        data: {
          component: {
            getCombinedFilter() {
              return 'abc';
            },
          },
        } as any,
        expected: true,
      },
    ];
    cases.forEach((e) => {
      it('should enable/disable expand button based on applied filter', () => {
        spyOn(component, 'onContentReady').and.callThrough();
        component.onContentReady(e.data);
        expect(component.disableFilterBtn).toBe(e.expected);
      });
    });
  });
});
