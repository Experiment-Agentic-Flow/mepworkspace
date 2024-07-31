import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ErrorMessagesComponent } from './error-messages.component';
//import { TwineCommon } from '../common/twinecommon';

describe(ErrorMessagesComponent.name, () => {
  let component: ErrorMessagesComponent;
  let fixture: ComponentFixture<ErrorMessagesComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule, FormsModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      declarations: [ErrorMessagesComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ErrorMessagesComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeDefined();
  });

  /*it('Twine Common- hide dropdown on scroll', () => {
    document.body.append('<div class="dropdown show"><button class="dropdown-toggle user-icon-button"></button></div>');
    document.body.append('<ul class="dropdown-list show"><div class="dropdown-item"></div></ul>');
    fixture.detectChanges();

    //TwineCommon.hideDropdownOnScroll();
    //TODO: Couldn't able to access elements to write expect
  });*/

  // Auto test will cover user interaction
});
