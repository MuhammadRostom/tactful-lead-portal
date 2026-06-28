const COMPANY_SIZE_SCORES = {
  '500+': 25,
  '201-500': 20,
  '51-200': 15,
  '11-50': 8,
  '1-10': 3,
}

const BUDGET_SCORES = {
  '$5000+/mo': 25,
  '$2000-5000/mo': 18,
  '$500-2000/mo': 10,
  '<$500/mo': 3,
}

const URGENCY_SCORES = {
  'Immediate': 25,
  'Within 1 Month': 18,
  'Within 3 Months': 10,
  'Just Exploring': 3,
}

const INDUSTRY_SCORES = {
  'Finance': 15,
  'Telecom': 15,
  'E-commerce': 12,
  'Retail': 12,
  'Hospitality': 8,
  'Other': 5,
}

export function calculateScore(leadData) {
  let score = 0

  score += COMPANY_SIZE_SCORES[leadData.company_size] ?? 3
  score += BUDGET_SCORES[leadData.expected_budget] ?? 3
  score += URGENCY_SCORES[leadData.urgency_level] ?? 3
  score += INDUSTRY_SCORES[leadData.industry] ?? 5

  if (leadData.interested_module === 'Full Platform') {
    score += 10
  }

  score = Math.min(100, Math.max(0, score))

  let lead_category
  if (score >= 70) {
    lead_category = 'Hot Lead'
  } else if (score >= 40) {
    lead_category = 'Warm Lead'
  } else {
    lead_category = 'Cold Lead'
  }

  return { lead_score: score, lead_category }
}

export function getRecommendedAction(score, leadData) {
  if (score >= 70 && leadData.urgency_level === 'Immediate') {
    return 'Call the contact today — high-intent lead'
  }
  if (score >= 70) {
    return 'Book a sales demo within 24 hours'
  }
  if (score >= 50 && ['$2000-5000/mo', '$5000+/mo'].includes(leadData.expected_budget)) {
    return 'Send personalized product brochure and schedule discovery call'
  }
  if (score >= 40) {
    return 'Send product education email sequence'
  }
  if (score >= 25) {
    return 'Add to nurture campaign — follow up in 30 days'
  }
  return 'Request more qualification details before proceeding'
}
