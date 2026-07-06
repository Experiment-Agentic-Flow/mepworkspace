export interface StepperItem {
  id: string;
  label: string;
  status: string;
  activeTime?: number;  
  holdTime?: number;
  children?: StepperItem[];
}