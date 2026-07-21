import { TestBed } from '@angular/core/testing';
import { TakeoffSelectedReplacementAssemblyGridColumnDefinition } from './takeoff-selected-replacement-assembly-grid-column-definition';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('TakeoffSelectedReplacementAssemblyGridColumnDefinition', () => {
  let service: TakeoffSelectedReplacementAssemblyGridColumnDefinition;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [TakeoffSelectedReplacementAssemblyGridColumnDefinition],
    });
    service = TestBed.inject(TakeoffSelectedReplacementAssemblyGridColumnDefinition);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should define assembly description column with correct properties', () => {
    expect(service.assemblyDescription.dataField).toBe('itemDescription');
    expect(service.assemblyDescription.width).toBe('50%');
    expect(service.assemblyDescription.allowEditing).toBe(false);
  });

  it('should define takeoff type column with correct properties', () => {
    expect(service.takeoffType.dataField).toBe('assemblyType');
    expect(service.takeoffType.width).toBe('25%');
    expect(service.takeoffType.allowEditing).toBe(false);
  });

  it('should define total price column with correct properties', () => {
    expect(service.totalPrice.dataField).toBe('priceTotal');
    expect(service.totalPrice.width).toBe('12.5%');
    expect(service.totalPrice.allowEditing).toBe(false);
  });

  it('should define total labor column with correct properties', () => {
    expect(service.totalLabor.dataField).toBe('laborTotal');
    expect(service.totalLabor.width).toBe('12.5%');
    expect(service.totalLabor.allowEditing).toBe(false);
  });
});
