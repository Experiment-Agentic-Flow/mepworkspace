import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { LoadCircuitCableSizingComponent } from './load-circuit-cable-sizing.component';
import { LoadFacade } from '../../../../../data-access/src/lib/+state/load.facade';
import { MockService } from 'ng-mocks';
import { provideMockStore } from '@ngrx/store/testing';
import { RouterModule } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('LoadCircuitCableSizingComponent', () => {
  let component: LoadCircuitCableSizingComponent;
  let fixture: ComponentFixture<LoadCircuitCableSizingComponent>;
  let loadFacadeStub: LoadFacade;
  let cableSizing = {
    maxCableSize: 100,
  };
  let cableSizingOptions = {
    maxCableSize: {
      availableOptions: [
        {
          value: null,
          displayValue: 'No Limit',
          available: true,
          notAvailableReason: '',
        },
        {
          value: 1,
          displayValue: '1 mm²',
          available: true,
          notAvailableReason: '',
        },
        {
          value: 1.5,
          displayValue: '1.5 mm²',
          available: true,
          notAvailableReason: '',
        },
        {
          value: 2.5,
          displayValue: '2.5 mm²',
          available: true,
          notAvailableReason: '',
        },
        {
          value: 4,
          displayValue: '4 mm²',
          available: true,
          notAvailableReason: '',
        },
      ],
      available: true,
      notAvailableReason: '',
    },
    isConnectedToCable: true,
    isAutoCableSize: true,
    fixedCableSize: 12,
  };

  beforeEach(async () => {
    loadFacadeStub = MockService(LoadFacade);
    await TestBed.configureTestingModule({
      imports: [
        LoadCircuitCableSizingComponent,
        RouterModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      providers: [{ provide: LoadFacade, loadFacadeStub }, provideMockStore(),
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(LoadCircuitCableSizingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should show load circuit cable sizing', () => {
    createComponent();
    component.cableSizingOptions = undefined;
    expect(component.showLoadCircuitCableSizing()).toBe(false);
  });

  it('should show load circuit cable sizing', () => {
    createComponent();
    component.cableSizingOptions = cableSizingOptions;
    expect(component.showMaxCableSize()).toBe(true);
  });

  it('should connected to cable', () => {
    createComponent();
    component.cableSizingOptions = cableSizingOptions;
    expect(component.isConnectedToCable()).toBe(true);
  });

  it('should cable size be auto', () => {
    createComponent();
    component.cableSizingOptions = cableSizingOptions;
    expect(component.isAutoCableSize()).toBe(true);
  });

  // it('should return load circuit cable sizing string', () => {
  //   createComponent();
  //   expect(component.getStringLoadCircuitCableSizing()).toBe('Load Circuit Cable Sizing');
  // });

  // it('should return cable size limit caption string', () => {
  //   createComponent();
  //   expect(component.getStringCableSizeLimitCaption()).toBe('Limit maximum cable size to');
  // });

  // it('should return not connected to cable string', () => {
  //   createComponent();
  //   expect(component.getStringNotConnectedToCable()).toBe('The load is not connected to a cable.');
  // });

  // it('should return fixed cable size caption string', () => {
  //   createComponent();
  //   expect(component.getStringFixedCableSizeCaption()).toBe('Cable size fixed at (mm²)');
  // });
});
