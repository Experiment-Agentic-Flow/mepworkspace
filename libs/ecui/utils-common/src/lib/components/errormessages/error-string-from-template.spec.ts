import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from "@angular/router/testing";
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ErrorStringFromTemplate } from './error-string-from-template';

xdescribe(ErrorStringFromTemplate.name, () => {
    let component: ErrorStringFromTemplate;
    let fixture: ComponentFixture<ErrorStringFromTemplate>;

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
          declarations: [
            ErrorStringFromTemplate
            ]
        })
        .compileComponents();
      });

    beforeEach(() => {
        fixture = TestBed.createComponent(ErrorStringFromTemplate);
        component = fixture.componentInstance;

        fixture.detectChanges();
      });

    it("should create", ()=>{
        expect(component).toBeDefined()

    });



    // Auto test will cover user interaction
});
