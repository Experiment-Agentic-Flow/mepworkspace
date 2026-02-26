import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TakeoffAssemblyToReplaceGridComponent } from './takeoff-assembly-to-replace-grid.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MEPGridComponent, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffAssemblyToReplaceGridConfig } from './configuration/takeoff-assembly-to-replace-grid.config';
import { MockModule } from 'ng-mocks';
import DataSource from 'devextreme/data/data_source';
import { By } from '@angular/platform-browser';

describe('TakeoffAssemblyToReplaceGridComponent', () => {
  let component: TakeoffAssemblyToReplaceGridComponent;
  let fixture: ComponentFixture<TakeoffAssemblyToReplaceGridComponent>;

  const getMockGridOptions = () => {
    return {
      editing: {
        mode: undefined,
        allowUpdating: true,
      },
      columns: [{ dataField: 'itemDescription' }],
    };
  };

  const gridConfigStub = {
    options: getMockGridOptions(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        MockModule(SharedUserInterfaceMepGridModule),
      ],
      declarations: [
        TakeoffAssemblyToReplaceGridComponent,
      ],
      providers: [
        { provide: TakeoffAssemblyToReplaceGridConfig, useFactory: () => gridConfigStub },
        provideZoneChangeDetection()
      ],
    })
      .overrideComponent(TakeoffAssemblyToReplaceGridComponent, {
        set: { providers: [{ provide: TakeoffAssemblyToReplaceGridConfig, useValue: gridConfigStub }] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(TakeoffAssemblyToReplaceGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

   describe('set grid configuration', () => {
    it('should set specific configuration to the grid', () => {
      const fixture = TestBed.createComponent(TakeoffAssemblyToReplaceGridComponent);
      const component = fixture.componentInstance;

      component.dataSource = new DataSource({
        store: {
          type: 'array',
          key: 'id',
          data: [
            <any>{ itemDescription: 'Assembly', takeoffType: "Count" },
          ],
        },
      });
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      expect(mepGrid).toBeTruthy();
      expect(mepGrid.gridOptions).toBeDefined();
      expect(mepGrid.gridOptions.editing.allowUpdating).toEqual(true);
      expect(mepGrid.gridOptions.editing.mode).toBeUndefined();
    });
  });
});