import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { of } from 'rxjs';
import { CloseoutFacade } from '@hcworkspace/persist';
import { BreakglobalComponent } from './breakglobal.component';

describe('BreakglobalComponent', () => {
  let component: BreakglobalComponent;
  let fixture: ComponentFixture<BreakglobalComponent>;

  beforeEach(async(() => {

    const closeoutFacade = <any>{
      get breakdown$() {
        return of();
      } 
    };



  TestBed.configureTestingModule({
    declarations: [ BreakglobalComponent ],
    imports: [DevextremeTestDoublesModule],
    providers: [
      { provide: CloseoutFacade, useFactory: () => closeoutFacade }
    ]
  })
  .compileComponents();
}));

beforeEach(() => {
  fixture = TestBed.createComponent(BreakglobalComponent);
  component = fixture.componentInstance;
  fixture.detectChanges();
});

it('should create', () => {
  expect(component).toBeTruthy();
});
});

