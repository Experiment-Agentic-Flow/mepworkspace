import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HelpComponent } from './help.component';
import { HELP_RESOURCES, HELP_TEXT_BLOCKS } from '@hcworkspace/vendorweb3d/support/model';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('HelpComponent', () => {
  let component: HelpComponent;
  let fixture: ComponentFixture<HelpComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HelpComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(HelpComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have helpTextBlocks defined', () => {
    expect(component.helpTextBlocks).toBe(HELP_TEXT_BLOCKS);
  });

  it('should have helpResources defined', () => {
    expect(component.helpResources).toBe(HELP_RESOURCES);
  });
});
