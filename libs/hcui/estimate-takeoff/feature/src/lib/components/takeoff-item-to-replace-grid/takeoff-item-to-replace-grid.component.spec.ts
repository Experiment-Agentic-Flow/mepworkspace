import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import DataSource from 'devextreme/data/data_source';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MEPGridComponent, MEPTemplateDirective } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemToReplaceGridComponent } from './takeoff-item-to-replace-grid.component';
import { MockComponent, MockDirective } from 'ng-mocks';
import { TakeoffItemToReplaceGridConfig } from './configuration/takeoff-item-to-replace-grid.config';
import { By } from '@angular/platform-browser';

describe('TakeoffItemToReplaceGridComponent', () => {
  let component: TakeoffItemToReplaceGridComponent;
  let fixture: ComponentFixture<TakeoffItemToReplaceGridComponent>;

   const getMockGridOptions = () => {
     return {
       editing: {
         mode: undefined,
         allowUpdating: true,
       },
       columns: [
         {
           dataField: 'catalogNumber',
         },
         {
           dataField: 'itemDescription',
         },
       ],
     };
   };

   const gridConfigStub = {
     options: getMockGridOptions(),
   };

  beforeEach(() => {
    const stateServiceStub = {
      userId$: EMPTY,
      get currencySymbol$() {
        return of('US');
      },
    };
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        TakeoffItemToReplaceGridComponent,
        MockComponent(MEPGridComponent),
        MockDirective(MEPTemplateDirective),
      ],
      providers: [
        // TakeoffItemToReplaceGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: TakeoffItemToReplaceGridConfig, useFactory: () => gridConfigStub },
      ],
    })
      .overrideComponent(TakeoffItemToReplaceGridComponent, {
        set: { providers: [{ provide: TakeoffItemToReplaceGridConfig, useValue: gridConfigStub }] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(TakeoffItemToReplaceGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('set grid configuration', () => {
    it('should set specific configuration to the grid', () => {
      const fixture = TestBed.createComponent(TakeoffItemToReplaceGridComponent);
      const component = fixture.componentInstance;

      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: [
            <any>{ sizes: '1', quantity: 10 },
            <any>{ sizes: '1', quantity: 20 },
            <any>{ sizes: '2', quantity: 10 },
          ],
        },
      });
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();
      expect(mepGrid.gridOptions).toBeDefined();
      expect(mepGrid.gridOptions.editing.allowUpdating).toEqual(true);
      expect(mepGrid.gridOptions.editing.mode).toBeUndefined;
    });
  });
});
