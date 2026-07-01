export interface StepperItem {
  label: string;
  status: string;
  activeTime?: number;  
  holdTime?: number;
  children?: { status: string }[];
}