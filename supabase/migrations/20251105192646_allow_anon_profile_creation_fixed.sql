/*
  # Allow Anonymous Users to Create Profiles During Signup

  The profile creation during signup happens via the anon key.
  We need to allow the INSERT operation during signup.
*/

DROP POLICY IF EXISTS "Users can create their own profile" ON profiles;

CREATE POLICY "Allow profile creation for new signups"
  ON profiles
  FOR INSERT
  TO public
  WITH CHECK (true);
