import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { MEPGridComponent, MEPTemplateDirective } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockDirective } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TakeoffSelectedReplacementItemGridConfig } from './configuration/takeoff-selected-replacement-item-grid.config';

import { TakeoffSelectedReplacementItemGridComponent } from './takeoff-selected-replacement-item-grid.component';

describe('TakeoffSelectedReplacementItemGridComponent', () => {
  let component: TakeoffSelectedReplacementItemGridComponent;
  let fixture: ComponentFixture<TakeoffSelectedReplacementItemGridComponent>;

  beforeEach(() => {
    const stateServiceStub = <any>{
      get currencySymbol$ (){
        return of();
      },
      get isAutomaticFittingsEnabled$ (){
        return of();
      },
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [
        TakeoffSelectedReplacementItemGridComponent,
        MockComponent(MEPGridComponent),
        MockDirective(MEPTemplateDirective),
      ],
      providers: [
        TakeoffSelectedReplacementItemGridConfig,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TakeoffSelectedReplacementItemGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('set grid configuration', () => {
    it('should set specific configuration to the grid', () => {
      const fixture = TestBed.createComponent(TakeoffSelectedReplacementItemGridComponent);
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
      expect(mepGrid.gridOptions.editing.allowUpdating).toEqual(false);
    });
  });
});
