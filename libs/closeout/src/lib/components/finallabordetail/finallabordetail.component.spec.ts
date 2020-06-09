import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FinallabordetailComponent } from './finallabordetail.component';
import { CloseoutFacade } from '@hcworkspace/hcui/closeout/data-access';
import { of } from 'rxjs';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

class MockRouter {
  navigate() {}
}

const mockRouter = new MockRouter();

describe('FinallabordetailComponent', () => {
  let component: FinallabordetailComponent;
  let fixture: ComponentFixture<FinallabordetailComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  closeoutFacadeStub = <any> {
    subGroups$: of(),
    updateSub() {}
  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ RouterTestingModule, TranslocoTestingModule, TranslocoLocaleModule.init() ],
      declarations: [ FinallabordetailComponent ],
       providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }}},
        {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub},
        { provide: Router, useValue: mockRouter }
      ],
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FinallabordetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate correctly with onViewBreakdownFactoring', () => {
    spyOn(mockRouter, 'navigate');
    component.onViewBreakdownFactoring();
    expect(mockRouter.navigate).toHaveBeenCalled();
  });

  it('should navigate correctly with onViewDirectLabor', () => {
    spyOn(mockRouter, 'navigate');
    component.onViewDirectLabor();
    expect(mockRouter.navigate).toHaveBeenCalled();
  });

  it('should navigate correctly with onViewIndirectLabor', () => {
    spyOn(mockRouter, 'navigate');
    component.onViewIndirectLabor();
    expect(mockRouter.navigate).toHaveBeenCalled();
  });
});
