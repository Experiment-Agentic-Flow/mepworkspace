import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { BreakswitchComponent } from './breakswitch.component';
import { CloseoutFacade } from '@hcworkspace/persist';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { of } from 'rxjs';

describe('BreakswitchComponent', () => {
  let component: BreakswitchComponent;
  let fixture: ComponentFixture<BreakswitchComponent>;
  const closeoutFacade = <any>{
  };

  const translocoServiceStub: TranslocoService = <any>{
    translate() {},
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false
    },
    getActiveLang() {},
    langChanges$: of()
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ TranslocoTestingModule ],
      declarations: [ BreakswitchComponent ],
      providers: [
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: TranslocoService, useFactory: () => translocoServiceStub }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BreakswitchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shoul translate button text on init', () => {
    const translocoService: TranslocoService = TestBed.get(TranslocoService);
    const spy = spyOn(translocoService, 'translate');

    component.ngOnInit();
    fixture.detectChanges();

    expect(spy).toHaveBeenCalledTimes(1);
  });
});
