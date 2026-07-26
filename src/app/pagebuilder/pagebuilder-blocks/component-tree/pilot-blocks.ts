import type { ComponentNode } from './types';

/**
 * Stage C pilot block trees.
 *
 * These are hand-authored ComponentNode trees that reproduce specific
 * legacy block structures as real structured trees. They are proof-of-concept
 * exports only — not wired into any picker or render path yet.
 */

export const ctaCenteredComponentTree: ComponentNode = {
  id: 'cta-01-centered-tree',
  type: 'container',
  styles: {
    width: '100%',
    paddingTop: '80px',
    paddingBottom: '80px',
    paddingLeft: '24px',
    paddingRight: '24px',
    backgroundColor: 'var(--pb-color-text)',
  },
  children: [
    {
      id: 'cta-01-centered-inner',
      type: 'container',
      styles: {
        maxWidth: '672px',
        marginLeft: 'auto',
        marginRight: 'auto',
        textAlign: 'center',
      },
      children: [
        {
          id: 'cta-01-centered-headline',
          type: 'heading',
          attributes: { level: '2' },
          styles: {
            color: 'var(--pb-color-bg)',
            fontSize: '36px',
            fontWeight: '600',
            letterSpacing: '-0.025em',
          },
          responsiveStyles: {
            mobile: { fontSize: '30px' },
          },
          content: 'Ready to get started?',
        },
        {
          id: 'cta-01-centered-subheadline',
          type: 'text',
          styles: {
            marginTop: '16px',
            fontSize: '18px',
            color: '#cbd5e1',
          },
          content: 'Set up your store in minutes — no credit card required, cancel anytime.',
        },
        {
          id: 'cta-01-centered-buttons',
          type: 'row',
          styles: {
            marginTop: '32px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            flexWrap: 'wrap',
          },
          children: [
            {
              id: 'cta-01-centered-primary',
              type: 'button',
              attributes: { href: '#' },
              styles: {
                display: 'inline-flex',
                alignItems: 'center',
                backgroundColor: '#ffffff',
                color: '#0f172a',
                paddingLeft: '24px',
                paddingRight: '24px',
                paddingTop: '12px',
                paddingBottom: '12px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                textDecoration: 'none',
              },
              content: 'Start free trial',
            },
            {
              id: 'cta-01-centered-secondary',
              type: 'button',
              attributes: { href: '#' },
              styles: {
                display: 'inline-flex',
                alignItems: 'center',
                paddingLeft: '24px',
                paddingRight: '24px',
                paddingTop: '12px',
                paddingBottom: '12px',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                color: '#ffffff',
                border: '1px solid rgba(255,255,255,0.2)',
                textDecoration: 'none',
              },
              content: 'Talk to sales',
            },
          ],
        },
      ],
    },
  ],
};
