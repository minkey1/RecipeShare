/*
  # Add Missing Profile INSERT Policy

  The profiles table was missing an INSERT policy that allows users to create their own profiles.
  This is needed for the signup flow to work correctly.
*/

CREATE POLICY "Users can create their own profile"
  ON profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);
