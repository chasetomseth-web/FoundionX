-- Add 'requires_action' to the upsell charge status enum.
-- Used when an off-session one-click upsell charge requires SCA/3DS
-- authentication to complete (Stripe authentication_required decline code).
ALTER TYPE public.upsell_charge_status ADD VALUE IF NOT EXISTS 'requires_action';
