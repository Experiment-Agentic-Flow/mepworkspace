import { ComponentFixture, TestBed } from "@angular/core/testing";
import { StepperComponent } from "./stepper.component";
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from "@angular/core";
import { StepperItem } from "../../models/stepper-item.model";
import { StepperItemStatus } from "../../enums/stepper-item-status.enum";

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
      { label: "Step 1", status: StepperItemStatus.Completed },
      { label: "Step 2", status: StepperItemStatus.Current },
      { label: "Step 3", status: StepperItemStatus.Pending }
    ] as Array<StepperItem>;

    component.stepperItems = stepperItems;
    const result = component.progressOffset;

    expect(result).toBeCloseTo(25, 4);
  });

  it("should return false when step does not have children", () => {
    const step = { label: "Step 1", status: StepperItemStatus.Completed } as StepperItem;

    const result = component.hasChildren(step);

    expect(result).toBeFalsy();
  });

  it("should return true when step has children", () => {
    const step = {
      label: "Step 1",
      status: StepperItemStatus.Completed,
      children: [{ status: StepperItemStatus.Completed }, { status: StepperItemStatus.Current }]
    } as StepperItem;

    const result = component.hasChildren(step);

    expect(result).toBeTruthy();
  });

  it("should calculate progress width correctly", () => {
    const stepperItems = [
      { label: "Step 1", status: StepperItemStatus.Completed },
      { label: "Step 2", status: StepperItemStatus.Current },
      { label: "Step 3", status: StepperItemStatus.Pending }
    ] as Array<StepperItem>;

    component.stepperItems = stepperItems;
    const result = component.calculateProgressWidth();

    expect(result).toBeCloseTo(25, 4);
  });

  it("should return 0 progress width when no current step is in progress and not all completed", () => {
    const stepperItems = [
      { label: "Step 1", status: StepperItemStatus.Completed },
      { label: "Step 2", status: StepperItemStatus.Pending },
      { label: "Step 3", status: StepperItemStatus.Pending }
    ] as Array<StepperItem>;

    component.stepperItems = stepperItems;
    const result = component.calculateProgressWidth();

    expect(result).toBe(0);
  });

  it("should return full progress width when all steps are completed", () => {
    const stepperItems = [
      { label: "Step 1", status: StepperItemStatus.Completed },
      { label: "Step 2", status: StepperItemStatus.Completed },
      { label: "Step 3", status: StepperItemStatus.Completed }
    ] as Array<StepperItem>;

    component.stepperItems = stepperItems;
    const result = component.calculateProgressWidth();

    expect(result).toBeCloseTo(50, 4);
  });
});