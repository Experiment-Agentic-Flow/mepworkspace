import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { LoadLoadingComponent } from './load-loading.component';
import { LoadFacade } from '../../../../../data-access/src/lib/+state/load.facade';
import { MockService } from 'ng-mocks';
import { provideMockStore } from '@ngrx/store/testing';
import { RouterModule } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('LoadLoadingComponent', () => {
  let component: LoadLoadingComponent;
  let fixture: ComponentFixture<LoadLoadingComponent>;
  let loadFacadeStub: LoadFacade;

  // Next:
  beforeEach(async () => {
    loadFacadeStub = MockService(LoadFacade);
    await TestBed.configureTestingModule({
      imports: [
        LoadLoadingComponent,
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
    TestBed.runInInjectionContext(() => {
      fixture = TestBed.createComponent(LoadLoadingComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
     });
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });
});
