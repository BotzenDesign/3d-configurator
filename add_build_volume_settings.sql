-- Botzen: single active X/Y/Z envelope for FDM and SLA, in mm.
-- Safe to re-run; existing merchant-adjusted values are never overwritten.
-- Uses the existing shared app_settings JSONB table (Botzen-only).
INSERT INTO public.app_settings (key, value, description) VALUES
  ('build_volume_fdm_x_mm', '330'::jsonb, 'Active FDM printer build volume X (width), mm'),
  ('build_volume_fdm_y_mm', '240'::jsonb, 'Active FDM printer build volume Y (depth), mm'),
  ('build_volume_fdm_z_mm', '300'::jsonb, 'Active FDM printer build volume Z (height), mm'),
  ('build_volume_sla_x_mm', '200'::jsonb, 'Active SLA printer build volume X (width), mm'),
  ('build_volume_sla_y_mm', '125'::jsonb, 'Active SLA printer build volume Y (depth), mm'),
  ('build_volume_sla_z_mm', '210'::jsonb, 'Active SLA printer build volume Z (height), mm')
ON CONFLICT (key) DO NOTHING;
