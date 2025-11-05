/*
  # Fix Recipe INSERT Policy

  The recipe INSERT policy needs to be modified to ensure proper row-level security.
  Currently, the policy only has WITH_CHECK but may need to handle INSERT operations differently.
*/

DROP POLICY IF EXISTS "Authenticated users can create recipes" ON recipes;

CREATE POLICY "Authenticated users can create recipes"
  ON recipes
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

GRANT INSERT ON recipes TO authenticated;
