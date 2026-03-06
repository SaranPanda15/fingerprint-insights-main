-- Rename patient_name to patient_first_name and add new columns
ALTER TABLE public.fingerprint_predictions 
ADD COLUMN patient_first_name text,
ADD COLUMN patient_last_name text,
ADD COLUMN patient_email text;

-- Copy existing data from patient_name to patient_first_name
UPDATE public.fingerprint_predictions 
SET patient_first_name = patient_name;

-- Drop old columns that are no longer needed
ALTER TABLE public.fingerprint_predictions 
DROP COLUMN patient_name,
DROP COLUMN patient_age,
DROP COLUMN patient_gender;