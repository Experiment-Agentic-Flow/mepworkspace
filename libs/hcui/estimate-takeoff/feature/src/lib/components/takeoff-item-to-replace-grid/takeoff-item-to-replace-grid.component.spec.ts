import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MEPGridComponent, MEPTemplateDirective } from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemToReplaceGridComponent } from './takeoff-item-to-replace-grid.component';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { TakeoffItemToReplaceGridConfig } from './configuration/takeoff-item-to-replace-grid.config';

describe('TakeoffItemToReplaceGridComponent', () => {
  let component: TakeoffItemToReplaceGridComponent;
  let fixture: ComponentFixture<TakeoffItemToReplaceGridComponent>;

   const getMockGridOptions = () => {
     return {
       editing: {
         mode: undefined,
       },
       scrolling: {
         showScrollbar: undefined,
       },
       selection: {
         showRowSelector: undefined,
       },
       filterRow: undefined,
       paging: {
         pageSize: undefined,
       },
       onContentReady: undefined,
       onEditorPreparing: undefined,
       onToolbarPreparing: undefined,
       onOptionChanged: undefined,
       onSelectionChanged: undefined,
       onRowRemoved: undefined,
       columns: [
         {
           dataField: 'catalogNumber',
         },
         {
           dataField: 'itemDescription',
         },
       ],
       stateStoring: { storageKey: '' },
       toolbarOptions: {},
     };
   };

   const gridConfigStub = {
     options: getMockGridOptions(),
     getSourceFilterValues() {},
   };

  beforeEach(async () => {
    const stateServiceStub = {
      userId$: EMPTY,
      get currencySymbol$() {
        return of('US');
      },
    };
    await TestBed.configureTestingModule({
      declarations: [
        TakeoffItemToReplaceGridComponent,
        MockComponent(MEPGridComponent),
        MockDirective(MEPTemplateDirective),
      ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TakeoffItemToReplaceGridConfig, useFactory: () => gridConfigStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffItemToReplaceGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
