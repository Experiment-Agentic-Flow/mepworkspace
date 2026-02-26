import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { provideMockStore } from '@ngrx/store/testing';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { LoadFacade } from '../../../../../data-access/src/lib/+state/load.facade';
import { LoadEarthFaultDisconnectionLimitComponent } from './load-earth-fault-disconnection-limit.component';
import { signal, provideZoneChangeDetection } from '@angular/core';

describe('LoadEarthFaultDisconnectionLimitComponent', () => {
  let component: LoadEarthFaultDisconnectionLimitComponent;
  let fixture: ComponentFixture<LoadEarthFaultDisconnectionLimitComponent>;
  let loadFacadeStub: LoadFacade;

  beforeEach(async () => {
    loadFacadeStub = MockService(LoadFacade);
    loadFacadeStub.fetchedLoad$ = EMPTY;
    loadFacadeStub.earthFaultDisconnectionTimeOptions$ = EMPTY;
    loadFacadeStub.inputEnabledSignal = signal(true);
    await TestBed.configureTestingModule({
      imports: [
        LoadEarthFaultDisconnectionLimitComponent,
        RouterModule.forRoot([]),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })],
      providers: [{provide: LoadFacade, useValue: loadFacadeStub}, provideMockStore(),
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  function createComponent(){
    fixture = TestBed.createComponent(LoadEarthFaultDisconnectionLimitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });
});
