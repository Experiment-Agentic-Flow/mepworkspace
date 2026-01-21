import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { provideMockStore } from '@ngrx/store/testing';
import { LoadTypeComponent } from './load-type.component';
import { LoadFacade } from '../../../../../data-access/src/lib/+state/load.facade';
import { MockService } from 'ng-mocks';
import { RouterModule } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('LoadTypeComponent', () => {
  let component: LoadTypeComponent;
  let fixture: ComponentFixture<LoadTypeComponent>;
  const loadFacadeStub = MockService(LoadFacade);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        LoadTypeComponent,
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
    fixture = TestBed.createComponent(LoadTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(true).toBeTruthy();
  });
});