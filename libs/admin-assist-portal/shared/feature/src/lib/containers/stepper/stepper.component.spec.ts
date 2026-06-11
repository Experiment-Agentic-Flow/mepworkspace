import { ComponentFixture, TestBed } from "@angular/core/testing";
import { StepperComponent } from "./stepper.component";
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from "@angular/core";
import { StepperItem } from "../../models/stepper-item.model";

describe("StepperComponent", () => {
  let component: StepperComponent;
  let fixture: ComponentFixture<StepperComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [StepperComponent],
      imports: [],
      providers: [],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(StepperComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it("should create the component", () => {
    expect(component).toBeTruthy();
  });

  it("should calculate progress offset correctly", () => {
    const stepperItems = [
      { label: "Step 1", status: "completed" },
      { label: "Step 2", status: "current" },
      { label: "Step 3", status: "upcoming" }
    ] as Array<StepperItem>;

    component.stepperItems = stepperItems;
    const result = component.progressOffset;

    expect(result).toBeCloseTo(25, 4);
  });

  it("should return false when step does not have children", () => {
    const step = { label: "Step 1", status: "completed" } as StepperItem;

    const result = component.hasChildren(step);

    expect(result).toBeFalsy();
  });

  it("should return true when step has children", () => {
    const step = {
      label: "Step 1",
      status: "completed",
      children: [{ status: "completed" }, { status: "current" }]
    } as StepperItem;

    const result = component.hasChildren(step);

    expect(result).toBeTruthy();
  });

  it("should calculate progress width correctly", () => {
    const stepperItems = [
      { label: "Step 1", status: "completed" },
      { label: "Step 2", status: "current" },
      { label: "Step 3", status: "upcoming" }
    ] as Array<StepperItem>;

    component.stepperItems = stepperItems;
    const result = component.calculateProgressWidth();

    expect(result).toBeCloseTo(25, 4);
  });

  it("should return 0 progress width when no current step is in progress and not all completed", () => {
    const stepperItems = [
      { label: "Step 1", status: "completed" },
      { label: "Step 2", status: "upcoming" },
      { label: "Step 3", status: "upcoming" }
    ] as Array<StepperItem>;

    component.stepperItems = stepperItems;
    const result = component.calculateProgressWidth();

    expect(result).toBe(0);
  });

  it("should return full progress width when all steps are completed", () => {
    const stepperItems = [
      { label: "Step 1", status: "completed" },
      { label: "Step 2", status: "completed" },
      { label: "Step 3", status: "completed" }
    ] as Array<StepperItem>;

    component.stepperItems = stepperItems;
    const result = component.calculateProgressWidth();

    expect(result).toBeCloseTo(50, 4);
  });
});