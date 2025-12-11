import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffReplaceAssemblyComponent } from './takeoff-replace-assembly.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { of } from 'rxjs';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { TakeoffAssemblyToReplaceGridColumnDefinition } from '../takeoff-assembly-to-replace-grid/configuration/takeoff-assembly-to-replace-grid-column-definition';
import { TakeoffAssemblyToReplaceGridConfig } from '../takeoff-assembly-to-replace-grid/configuration/takeoff-assembly-to-replace-grid.config';

describe('TakeoffReplaceAssemblyComponent', () => {
  let component: TakeoffReplaceAssemblyComponent;
  let fixture: ComponentFixture<TakeoffReplaceAssemblyComponent>;

  const hcuiEstimatesApiStub = {
    currencySymbol$: of('$'),
  };

  const columnDefinitionsStub = {
    assemblyDescription: { dataField: 'itemDescription' },
    takeoffType: { dataField: 'assemblyType' },
    totalPrice: { dataField: 'priceTotal' },
    totalLabor: { dataField: 'laborTotal' },
  };

  const gridConfigStub = {
    options: {
      columns: [
        { dataField: 'itemDescription' },
        { dataField: 'assemblyType' },
        { dataField: 'priceTotal' },
        { dataField: 'laborTotal' },
      ],
      editing: { allowUpdating: false },
      currencySymbol: '$',
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TakeoffReplaceAssemblyComponent, 
        TranslocoTestingModule.forRoot({ 
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        })
      ],
      providers: [
        { provide: HcuiEstimatesApi, useValue: hcuiEstimatesApiStub },
        { provide: TakeoffAssemblyToReplaceGridColumnDefinition, useValue: columnDefinitionsStub },
        { provide: TakeoffAssemblyToReplaceGridConfig, useValue: gridConfigStub },
      ],
      schemas: [NO_ERRORS_SCHEMA], // Ignore unknown elements like mep-grid
    }).compileComponents();

    fixture = TestBed.createComponent(TakeoffReplaceAssemblyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show dialog on init', () => {
    expect(component.showReplaceAssemblyDialog).toBe(true);
  });

  it('should emit close event when onClose is called', () => {
    jest.spyOn(component.close, 'emit');
    component.onClose();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should close dialog when onClose is called', () => {
    component.onClose();
    expect(component.showReplaceAssemblyDialog).toBe(false);
  });

  it('should close dialog when onReplaceAssembly is called', () => {
    component.onReplaceAssembly();
    expect(component.showReplaceAssemblyDialog).toBe(false);
  });
});