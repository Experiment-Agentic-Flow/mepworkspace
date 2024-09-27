export interface AccordionNode {
  title: string;
  route?: string;
  activeRoute?: boolean;
  expanded?: boolean;
  topLevel?: boolean;
  borderLeft?: boolean;
  borderLeftApplicable?: boolean;
  borderBottom?: boolean;
  img?: string;
  children?: AccordionNode[];
}
