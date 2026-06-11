export interface StepperItem {
  label: string;
  status: 'completed' | 'current' | 'pending';
  activeTime?: string;  
  holdTime?: string;
  children?: { status: 'completed' | 'current' }[];
}