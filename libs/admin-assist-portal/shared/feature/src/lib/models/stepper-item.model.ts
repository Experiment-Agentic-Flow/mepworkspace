import { StepperItemStatus } from "../enums/stepper-item-status.enum";

export interface StepperItem {
  label: string;
  status: StepperItemStatus;
  activeTime?: string;  
  holdTime?: string;
  children?: { status: StepperItemStatus }[];
}