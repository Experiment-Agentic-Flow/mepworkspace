import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { NoItemsComponent } from './no-items.component';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('NoItemsComponent', () => {
  let component: NoItemsComponent;
  let fixture: ComponentFixture<NoItemsComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [ 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
       ],
      declarations: [ NoItemsComponent ],
      providers: [ { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} } ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NoItemsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit()', () => {
    it('should get/set the browser language', () => {
      const expected = "esperanto";
      const langSpy = spyOn(component, '_getBrowserCultureLang').and.returnValue(expected);

      component.ngOnInit();
      fixture.detectChanges();

      expect(langSpy).toHaveBeenCalled();
      expect(component.browserLang).toEqual(expected);
    });
  });
});
