-- Add patient details columns to fingerprint_predictions table
ALTER TABLE public.fingerprint_predictions
ADD COLUMN patient_name TEXT,
ADD COLUMN patient_age INTEGER,
ADD COLUMN patient_gender TEXT,
ADD COLUMN patient_phone TEXT,
ADD COLUMN patient_address TEXT;