export interface AccordionNode {
  id: string;
  title: string;
  route?: string;
  activeRoute?: boolean;
  expanded?: boolean;
  topLevel?: boolean;
  borderLeft?: boolean;
  borderLeftApplicable?: boolean;
  borderBottom?: boolean;
  closeSidebar?: boolean;
  img?: string;
  children?: AccordionNode[];
  type?: string;
}
