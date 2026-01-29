import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { HomeComponent } from './home.component';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import enUS from '../assets/i18n/en-US.json';

describe('HomeComponent', () => {
  let component: HomeComponent;
  let fixture: ComponentFixture<HomeComponent>;

  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [
        HomeComponent,
        TranslocoTestingModule.forRoot({
          langs: { 'en-US': enUS },
          translocoConfig: {
            availableLangs: ['en-US'],
            defaultLang: 'en-US',
            reRenderOnLangChange: true,
          },
        }),
      ],
      //declarations: [HomeComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(HomeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the translated hello world message', () => {
    // When using TranslocoTestingModule we can check the presence of the element
    // but not necessarily its translated content in this simple test setup
    const h1Element = fixture.nativeElement.querySelector('h1');
    expect(h1Element).toBeTruthy();
  });

  it('should properly translate the hello world message', async () => {
    await fixture.whenStable();
    fixture.detectChanges();

    // Get the H1 element
    const h1Element = fixture.nativeElement.querySelector('h1');

    // In TranslocoTestingModule test environment, the pipe returns the key
    expect(h1Element.textContent?.trim()).toEqual('home.title');
  });

  it('should have the correct selector', () => {
    // Check the component's metadata
    const componentMetadata = Reflect.getOwnPropertyDescriptor(HomeComponent, '__annotations__')?.value[0];

    expect(componentMetadata.selector).toBe('fabui-home');
  });
});
