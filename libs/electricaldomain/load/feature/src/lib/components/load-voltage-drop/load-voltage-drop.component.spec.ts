import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { LoadVoltageDropComponent } from './load-voltage-drop.component';
import { LoadFacade } from '../../../../../data-access/src/lib/+state/load.facade';
import { MockService } from 'ng-mocks';
import { provideMockStore } from '@ngrx/store/testing';
import { RouterModule } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('LoadVoltageDropComponent', () => {
  let component: LoadVoltageDropComponent;
  let fixture: ComponentFixture<LoadVoltageDropComponent>;
  let loadFacadeStub: LoadFacade;

  beforeEach(async () => {
    loadFacadeStub = MockService(LoadFacade);
    await TestBed.configureTestingModule({
      imports: [
        LoadVoltageDropComponent,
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
      ]
    }).compileComponents();
  });

  function createComponent(){
    fixture = TestBed.createComponent(LoadVoltageDropComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });
});
