import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { CloseoutFacade } from '@hcworkspace/persist';
import { SubparentaddgroupComponent } from './subparentaddgroup.component';
import { DevExtremeModule } from 'devextreme-angular';
import { of, pipe } from 'rxjs';

describe('SubparentaddgroupComponent', () => {
  let component: SubparentaddgroupComponent;
  let fixture: ComponentFixture<SubparentaddgroupComponent>;
  let closeoutFacadeStub: CloseoutFacade;
  closeoutFacadeStub = <any> {
    sub$: of(),
    updateSub() {}
  }

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ SubparentaddgroupComponent ],
      imports: [DevExtremeModule],
      providers: [
        {provide: CloseoutFacade, useFactory: () => closeoutFacadeStub}
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SubparentaddgroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
