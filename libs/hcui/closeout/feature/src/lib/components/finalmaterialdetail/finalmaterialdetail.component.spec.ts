import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { FinalmaterialdetailComponent } from './finalmaterialdetail.component';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { Router } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { MockService } from 'ng-mocks';

describe('FinalmaterialdetailComponent', () => {
  let component: FinalmaterialdetailComponent;
  let fixture: ComponentFixture<FinalmaterialdetailComponent>;
  let closeoutFacade: CloseoutFacade;
  let router: Router;

  beforeEach(() => {
    closeoutFacade = MockService(CloseoutFacade);

    router = MockService(Router, {
      navigate: jest.fn(),
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      declarations: [FinalmaterialdetailComponent],
      providers: [
        { provide: CloseoutFacade, useValue: closeoutFacade },
        { provide: Router, useValue: router },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FinalmaterialdetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate correctly with onViewPricedItems', () => {
    jest.spyOn(router, 'navigate');
    component.onViewPricedItems();
    expect(router.navigate).toHaveBeenCalled();
  });
});
