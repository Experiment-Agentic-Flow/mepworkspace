import { TestBed, ComponentFixture, async } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { CommandRouter, CommandState } from './services/CommandRouter';
import { UiCommand } from './UiCommand';


xdescribe(UiCommand.name, () => {

  let component: UiCommand;
  let fixture: ComponentFixture<UiCommand>;

  beforeEach( async(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientModule],
      declarations: [
        UiCommand
     ],
     providers: [ CommandRouter ]
    })
  ));

  beforeEach(() => {
    fixture = TestBed.createComponent(UiCommand);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

it('should check UiCommand', () => {
  expect(component).toBeTruthy();
})

it('should check PublicCommands', () => {
  component.commandState = new CommandState()
  component.commandState.isDisabled = true;
  component.disabled;
  fixture.detectChanges();
  expect(component.commandState.isDisabled).toBeTruthy();

  component.commandState.isChecked = true;
  component.checked;
  fixture.detectChanges();
  expect(component.commandState.isChecked).toBeTruthy();

  component.commandState.isHidden = true;
  component.hidden;
  fixture.detectChanges();
  expect(component.commandState.isHidden).toBeTruthy();
  
  component.checkable;
  fixture.detectChanges();
  expect(component.checkable).toBeFalsy();
  
})

});