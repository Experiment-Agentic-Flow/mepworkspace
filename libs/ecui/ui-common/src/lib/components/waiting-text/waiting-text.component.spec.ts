import { async, ComponentFixture, TestBed } from "@angular/core/testing"
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule } from "@angular/material/icon";
import { FormsModule } from "@angular/forms";
import { HttpClientModule } from "@angular/common/http";
import { WaitingTextComponent } from "./waiting-text.component";
import { WaitingTextLogic } from "./waiting-text-logic";

describe(WaitingTextComponent.name, () => {
  let component: WaitingTextComponent;
  let fixture: ComponentFixture<WaitingTextComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, FormsModule, HttpClientModule],
      declarations: [WaitingTextComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(WaitingTextComponent);
    component = fixture.componentInstance;
    component.waitingTextLogic = new WaitingTextLogic("message");
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('getBackgroundColor', () => {
    component.backgroundColor = undefined;
    // tslint:disable-next-line: no-unused-expression
    component.getBackgroundColor;
    expect(component.getBackgroundColor).toBe('white')
    fixture.detectChanges();

    component.backgroundColor = "grey"
    // tslint:disable-next-line: no-unused-expression
    component.getBackgroundColor;
    expect(component.getBackgroundColor).toBe('grey');
  });

  it('verify start and stop waiting logic', () => {
    component.waitingTextLogic._dotDotDot = "abc";
    component.waitingTextLogic.start(3);
    fixture.detectChanges();

    component.waitingTextLogic.start(undefined);
    fixture.detectChanges();

    component.waitingTextLogic.stop()
    expect(component.waitingTextLogic.waiting).toBeFalsy();
  })
});
