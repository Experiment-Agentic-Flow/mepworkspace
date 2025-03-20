import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoadDetailsComponent } from './load-details.component';
import { LoadFacade } from '../../../../../data-access/src';
import { StoreModule } from '@ngrx/store';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('LoadDetailComponent', () => {
  let component: LoadDetailsComponent;
  let fixture: ComponentFixture<LoadDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        StoreModule.forRoot(),
        LoadDetailsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        })
      ],
      providers: [LoadFacade]
    }).compileComponents();
  });

  function createComponent(){
    TestBed.runInInjectionContext(() => {
      fixture = TestBed.createComponent(LoadDetailsComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
     });
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });
});
