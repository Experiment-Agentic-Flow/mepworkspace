export interface StepperItem {
  label: string;
  status: string;
  activeTime?: string;  
  holdTime?: string;
  children?: { status: string }[];
}