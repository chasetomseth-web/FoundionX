import { ElementTemplate, ElementCategory, ELEMENT_CATEGORY_LABELS } from './types';
import { buttons } from './elements/buttons';
import { text } from './elements/text';
import { media } from './elements/media';
import { layout } from './elements/layout-container';
import { lists } from './elements/lists';
import { form } from './elements/form';
import { checkoutForms } from './elements/checkout-forms';
import { countdownTimers } from './elements/countdown-timers';
import { navigationBar } from './elements/navigation-bar';
import { tabs } from './elements/tabs';
import { devices } from './elements/devices';
import { grooveApps } from './elements/groove-apps';
import { other } from './elements/other';

export * from './types';

export const ELEMENT_LIBRARY: ElementTemplate[] = [
  ...grooveApps,
  ...buttons,
  ...checkoutForms,
  ...countdownTimers,
  ...devices,
  ...form,
  ...layout,
  ...lists,
  ...media,
  ...navigationBar,
  ...tabs,
  ...text,
  ...other,
];

export function getElementsByCategory(category: ElementCategory): ElementTemplate[] {
  return ELEMENT_LIBRARY.filter((e) => e.category === category);
}

export function getElementById(id: string): ElementTemplate | undefined {
  return ELEMENT_LIBRARY.find((e) => e.id === id);
}

export const ELEMENT_CATEGORY_ORDER: ElementCategory[] = [
  ElementCategory.Layout,
  ElementCategory.Text,
  ElementCategory.Buttons,
  ElementCategory.Media,
  ElementCategory.Lists,
  ElementCategory.Form,
  ElementCategory.CheckoutForms,
  ElementCategory.NavigationBar,
  ElementCategory.Tabs,
  ElementCategory.CountdownTimers,
  ElementCategory.Devices,
  ElementCategory.GrooveApps,
  ElementCategory.Other,
];

export function getElementPickerSections() {
  return ELEMENT_CATEGORY_ORDER.map((category) => ({
    category,
    label: ELEMENT_CATEGORY_LABELS[category],
    elements: getElementsByCategory(category),
  }));
}
