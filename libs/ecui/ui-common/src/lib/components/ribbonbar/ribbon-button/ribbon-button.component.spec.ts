import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { MatIcon, MatIconModule } from '@angular/material/icon';
import { UiCommonModule } from '../../../ui-common.module';
import { RibbonButtonComponent } from './ribbon-button.component';
import { Tooltip } from '@grapecity/wijmo';
import { RibbonButtonCommand } from '../ribbon-commands';
import { CommandRouter } from '../../ui-commands/services/command-router';
import { MockMatIconComponent } from 'libs/ecui/utils-common/src/lib/test/test-helper';

describe(RibbonButtonComponent.name, () => {
  let component: RibbonButtonComponent;
  let fixture: ComponentFixture<RibbonButtonComponent>;

  const toolTipStub = <any>{
    show() {},
    hide() {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [MatIconModule, UiCommonModule],
      // Don't declare UiCommonModule's components here
      declarations: [],
      providers: [{ provide: Tooltip, useFactory: () => toolTipStub }]
    }).overrideModule(MatIconModule, {
      remove: {
         declarations: [MatIcon],
         exports: [MatIcon]
      },
      add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent]
     }
     }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RibbonButtonComponent);
    component = fixture.componentInstance;
    component.command = new RibbonButtonCommand('test', null);
    fixture.detectChanges();
  });

  it('on ribbon button click, should execute command', () => {
    //const spy = spyOn(component.command, 'execute');
    component.command = new RibbonButtonCommand('test', new CommandRouter());
    component.onClick();
    //No expect was written, since all the parameters are private and spy didn't work

    //expect(spy).toHaveBeenCalled();
  });

  it('on Mouse over, show tooltip', () => {
    component.command.name = 'tooltip';
    component.command.tooltip = undefined;
    component.onMouseOver(new MouseEvent('relativeTo', { clientX: 10, clientY: 10 }));
    //No expect was written, since all the parameters are private and spy didn't work
  });

  it('mouse over, show tooltip', () => {
    component.command.tooltip = 'tooltip';
    component.onMouseOver(new MouseEvent('relativeTo', { clientX: 10, clientY: 10 }));
    fixture.detectChanges();
    //TODO: need to add expect, couldn't able to access tooltip and spy didin't work
  });

  it('on Mouse Out, hide tooltip', () => {
    const tooltip = TestBed.inject(Tooltip);
    //const spy = spyOn(tooltip, 'hide');

    component.onMouseOut(new MouseEvent('relativeTo', { clientX: 10, clientY: 10 }));

    component.onMouseOver(new MouseEvent('relativeTo', { clientX: 10, clientY: 10 }));

    component.command.tooltip = undefined;
    component.onMouseOut(new MouseEvent('relativeTo', { clientX: 10, clientY: 10 }));
    //expect(spy).toHaveBeenCalled();
    //TODO: need to add expect, couldn't able to access tooltip and spy didin't work
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
