import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const __dirname = dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: join(__dirname, '.env') })

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

// Get first user from auth to attach leads to
const { data: { users } } = await supabase.auth.admin.listUsers()
if (!users.length) {
  console.error('No users found. Sign up first then run this script.')
  process.exit(1)
}
const user_id = users[0].id
console.log(`Seeding leads for user: ${users[0].email}`)

const leads = [
  {
    company_name: 'NovaTech Solutions',
    contact_name: 'Sarah Mitchell',
    email: 'sarah.mitchell@novatech.io',
    company_size: '500+',
    industry: 'Finance',
    country: 'USA',
    pain_point: 'Our support team is overwhelmed with repetitive customer queries and we need an AI solution to reduce ticket volume.',
    interested_module: 'Full Platform',
    expected_budget: '$5000+/mo',
    urgency_level: 'Immediate',
    lead_score: 85,
    lead_category: 'Hot Lead',
    recommended_action: 'Call the contact today — high-intent lead',
    status: 'New',
    slack_notified: true,
  },
  {
    company_name: 'RetailEdge Co.',
    contact_name: 'James Owusu',
    email: 'j.owusu@retailedge.com',
    company_size: '201-500',
    industry: 'Retail',
    country: 'UK',
    pain_point: 'We are losing customers due to slow response times across email and social channels during peak shopping seasons.',
    interested_module: 'Unified Inbox',
    expected_budget: '$2000-5000/mo',
    urgency_level: 'Within 1 Month',
    lead_score: 62,
    lead_category: 'Warm Lead',
    recommended_action: 'Send personalized product brochure and schedule discovery call',
    status: 'Contacted',
    slack_notified: false,
  },
  {
    company_name: 'Horizon Telecom',
    contact_name: 'Fatima Al-Rashid',
    email: 'fatima@horizontelecom.ae',
    company_size: '500+',
    industry: 'Telecom',
    country: 'UAE',
    pain_point: 'Managing customer complaints across 6 different channels is causing our agents to miss SLAs consistently.',
    interested_module: 'AI Chatbot',
    expected_budget: '$5000+/mo',
    urgency_level: 'Immediate',
    lead_score: 90,
    lead_category: 'Hot Lead',
    recommended_action: 'Call the contact today — high-intent lead',
    status: 'Demo Scheduled',
    slack_notified: true,
  },
  {
    company_name: 'QuickBite Delivery',
    contact_name: 'Carlos Mendez',
    email: 'carlos.m@quickbite.mx',
    company_size: '51-200',
    industry: 'E-commerce',
    country: 'Mexico',
    pain_point: 'Customer order inquiries are flooding our WhatsApp and we have no structured way to handle them at scale.',
    interested_module: 'Automation Studio',
    expected_budget: '$500-2000/mo',
    urgency_level: 'Within 3 Months',
    lead_score: 38,
    lead_category: 'Cold Lead',
    recommended_action: 'Add to nurture campaign — follow up in 30 days',
    status: 'New',
    slack_notified: false,
  },
  {
    company_name: 'GrandStay Hotels',
    contact_name: 'Priya Sharma',
    email: 'priya.sharma@grandstay.in',
    company_size: '201-500',
    industry: 'Hospitality',
    country: 'India',
    pain_point: 'Guest complaints and booking queries take too long to resolve and we are getting negative reviews as a result.',
    interested_module: 'Unified Inbox',
    expected_budget: '$2000-5000/mo',
    urgency_level: 'Within 1 Month',
    lead_score: 55,
    lead_category: 'Warm Lead',
    recommended_action: 'Send product education email sequence',
    status: 'New',
    slack_notified: false,
  },
  {
    company_name: 'FinWise Analytics',
    contact_name: 'David Chen',
    email: 'd.chen@finwise.sg',
    company_size: '11-50',
    industry: 'Finance',
    country: 'Singapore',
    pain_point: 'Our small support team cannot keep up with client onboarding questions and we need automation urgently.',
    interested_module: 'AI Chatbot',
    expected_budget: '<$500/mo',
    urgency_level: 'Just Exploring',
    lead_score: 18,
    lead_category: 'Cold Lead',
    recommended_action: 'Request more qualification details before proceeding',
    status: 'Not Qualified',
    slack_notified: false,
  },
  {
    company_name: 'StyleNow Fashion',
    contact_name: 'Amina Diallo',
    email: 'amina@stylenow.fr',
    company_size: '51-200',
    industry: 'E-commerce',
    country: 'France',
    pain_point: 'Returns and refund inquiries spike every weekend and our team works overtime just to clear the backlog.',
    interested_module: 'Automation Studio',
    expected_budget: '$500-2000/mo',
    urgency_level: 'Within 1 Month',
    lead_score: 45,
    lead_category: 'Warm Lead',
    recommended_action: 'Send product education email sequence',
    status: 'Contacted',
    slack_notified: false,
  },
  {
    company_name: 'TelcoMax Egypt',
    contact_name: 'Omar Fawzy',
    email: 'o.fawzy@telcomax.eg',
    company_size: '500+',
    industry: 'Telecom',
    country: 'Egypt',
    pain_point: 'We handle over 50,000 support tickets monthly across voice and digital and need an AI layer to deflect at least 30%.',
    interested_module: 'Full Platform',
    expected_budget: '$5000+/mo',
    urgency_level: 'Immediate',
    lead_score: 95,
    lead_category: 'Hot Lead',
    recommended_action: 'Call the contact today — high-intent lead',
    status: 'Won',
    slack_notified: true,
  },
  {
    company_name: 'ShopZone Arabia',
    contact_name: 'Layla Hassan',
    email: 'layla.h@shopzone.sa',
    company_size: '201-500',
    industry: 'Retail',
    country: 'Saudi Arabia',
    pain_point: 'During Ramadan sales our support volume triples and we lose thousands in revenue due to delayed responses to buyers.',
    interested_module: 'Full Platform',
    expected_budget: '$2000-5000/mo',
    urgency_level: 'Within 1 Month',
    lead_score: 72,
    lead_category: 'Hot Lead',
    recommended_action: 'Book a sales demo within 24 hours',
    status: 'Demo Scheduled',
    slack_notified: true,
  },
  {
    company_name: 'MicroStart Labs',
    contact_name: 'Tom Eriksson',
    email: 'tom@microstartlabs.se',
    company_size: '1-10',
    industry: 'Other',
    country: 'Sweden',
    pain_point: 'As an early stage startup we want to set up customer support infrastructure before we scale to avoid growing pains later.',
    interested_module: 'Analytics',
    expected_budget: '<$500/mo',
    urgency_level: 'Just Exploring',
    lead_score: 8,
    lead_category: 'Cold Lead',
    recommended_action: 'Request more qualification details before proceeding',
    status: 'New',
    slack_notified: false,
  },
]

const { error } = await supabase
  .from('leads')
  .insert(leads.map(l => ({ ...l, user_id })))

if (error) {
  console.error('Error inserting leads:', error.message)
} else {
  console.log(`✅ Successfully inserted ${leads.length} test leads!`)
}
