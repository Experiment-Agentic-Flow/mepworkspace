import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { DevextremeTestDoublesModule } from "@hcworkspace/devextreme-test-doubles";
import { BreakdrawingComponent } from './breakdrawing.component';
import { of } from 'rxjs';
import { CloseoutFacade } from '@hcworkspace/persist';

describe('BreakdrawingComponent', () => {
  let component: BreakdrawingComponent;
  let fixture: ComponentFixture<BreakdrawingComponent>;

  beforeEach(async(() => {

      const closeoutFacade = <any>{
        get breakdown$() {
          return of();
        } 
      };



    TestBed.configureTestingModule({
      declarations: [ BreakdrawingComponent ],
      imports: [DevextremeTestDoublesModule],
      providers: [
        { provide: CloseoutFacade, useFactory: () => closeoutFacade }
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(BreakdrawingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should handle keypress correctly', () => {
   var fakeEvent = {
    preventDefault : function() {},
    keyCode : 46
   };

   spyOn(fakeEvent, 'preventDefault');

   component.onKeyPress({event : fakeEvent});

   expect(fakeEvent.preventDefault).toHaveBeenCalled();
  });

  it('should call onEditorPreparing to focus', () => {
    var fakePrepare = {
      dataField: "factor",
      parentType : "dataRow",
      editorOptions: { onFocusIn : null }
    };
    
    expect(fakePrepare.editorOptions.onFocusIn).toBeFalsy();
 
    component.onEditorPreparing(fakePrepare);
 
    // Should be truthy instead of null
    expect(fakePrepare.editorOptions.onFocusIn).toBeTruthy();
   });
});
