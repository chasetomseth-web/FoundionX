/**
 * Stage A — JSON component-tree model.
 *
 * This defines the common interface every component node shares, matching
 * the blueprint's id/type/styles/responsiveStyles/children/events/animations/
 * visibility/attributes/content shape.
 *
 * Stage A only implements the two node types needed for proof-of-life:
 *   - "container"  — renders a div, applies styles + responsive overrides,
 *                    recursively renders children
 *   - "legacy-html-block" — renders raw HTML via dangerouslySetInnerHTML
 *                            (escape hatch for Stage B wrapping)
 *
 * Additional node types (text, button, image, etc.) are deferred to Stage C.
 */

export interface ComponentNode {
  id: string;
  type: string;
  styles: Record<string, string>;
  responsiveStyles?: {
    tablet?: Record<string, string>;
    mobile?: Record<string, string>;
  };
  children?: ComponentNode[];
  events?: Record<string, string>;
  animations?: Record<string, unknown>;
  visibility?: { desktop?: boolean; tablet?: boolean; mobile?: boolean };
  attributes?: Record<string, string>;
  content?: string;
}
