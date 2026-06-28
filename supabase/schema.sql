-- Create leads table
CREATE TABLE leads (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  company_name text NOT NULL,
  contact_name text NOT NULL,
  email text NOT NULL,
  company_size text NOT NULL,
  industry text NOT NULL,
  country text NOT NULL,
  pain_point text NOT NULL,
  interested_module text NOT NULL,
  expected_budget text NOT NULL,
  urgency_level text NOT NULL,
  lead_score integer NOT NULL DEFAULT 0,
  lead_category text NOT NULL DEFAULT 'Cold Lead',
  recommended_action text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'New',
  slack_notified boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- RLS Policy: users can only access their own leads
CREATE POLICY "Users can manage their own leads"
  ON leads
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
