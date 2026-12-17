import { UrlFeatures, ShapExplanationItem, RiskLevel, Prediction, SecurityRecommendation } from '../types';

const SUSPICIOUS_KEYWORDS = [
  'login', 'signin', 'log-in', 'sign-in', 'verify', 'verification',
  'account', 'security', 'secure', 'banking', 'update', 'wallet',
  'support', 'confirm', 'confirmation', 'authenticate', 'auth',
  'recover', 'password', 'credential', 'webscr', 'ebayisapi',
  'paypal', 'appleid', 'microsoft', 'netflix', 'chase', 'wellsfargo',
  'binance', 'metamask', 'bonus', 'claim', 'free', 'urgent', 'suspended'
];

const HIGH_RISK_TLDS = [
  'top', 'xyz', 'work', 'click', 'link', 'gq', 'cf', 'ml', 'tk',
  'ga', 'buzz', 'surf', 'icu', 'fit', 'cam', 'rest', 'monster'
];

export function extractUrlFeatures(rawUrl: string): UrlFeatures {
  let normalizedUrl = rawUrl.trim();
  if (!/^https?:\/\//i.test(normalizedUrl)) {
    // If protocol missing, assume http for extraction check
    normalizedUrl = 'http://' + normalizedUrl;
  }

  let parsed: URL;
  try {
    parsed = new URL(normalizedUrl);
  } catch {
    // Fallback parser if URL constructor fails
    const match = normalizedUrl.match(/^(https?:\/\/)?([^/?#]+)(.*)$/i);
    const host = match ? match[2] : normalizedUrl;
    parsed = {
      protocol: normalizedUrl.startsWith('https') ? 'https:' : 'http:',
      hostname: host,
      pathname: match ? match[3] || '/' : '/',
    } as URL;
  }

  const hostname = (parsed.hostname || '').toLowerCase();
  const pathname = parsed.pathname || '';
  const search = parsed.search || '';
  const fullUrl = rawUrl.trim();

  // IP Address Detection
  const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
  const isIp = ipv4Regex.test(hostname) || /^\[?[0-9a-fA-F:]+\]?$/.test(hostname);

  // Subdomains calculation
  const hostParts = hostname.split('.').filter(Boolean);
  let subdomainsCount = 0;
  let tld = '';
  if (isIp) {
    subdomainsCount = 0;
    tld = 'ip-address';
  } else if (hostParts.length >= 2) {
    tld = hostParts[hostParts.length - 1];
    // Exclude root domain and TLD (e.g. sub.domain.com -> 1 subdomain)
    subdomainsCount = Math.max(0, hostParts.length - 2);
  }

  // Suspicious keywords scan
  const urlLower = fullUrl.toLowerCase();
  const foundKeywords: string[] = [];
  for (const kw of SUSPICIOUS_KEYWORDS) {
    if (urlLower.includes(kw)) {
      foundKeywords.push(kw);
    }
  }

  // Special characters count
  const specialCharsRegex = /[@\-_=?%&+~!$*;,()]/g;
  const specialCharsMatches = fullUrl.match(specialCharsRegex);
  const specialCharsCount = specialCharsMatches ? specialCharsMatches.length : 0;

  // URL Encoding
  const hasUrlEncoding = /%[0-9a-fA-F]{2}/.test(fullUrl);

  // At symbol
  const hasAtSymbol = fullUrl.includes('@');

  // Double slash in path redirect
  const doubleSlashRedirect = Boolean(pathname.includes('//') || (parsed.href ? parsed.href.indexOf('//', 8) > 0 : false));

  // Hyphen in domain
  const hyphenInDomain = hostname.includes('-');

  // Shannon Entropy of hostname
  const entropy = calculateEntropy(hostname);

  return {
    url_length: fullUrl.length,
    domain_length: hostname.length,
    subdomains_count: subdomainsCount,
    suspicious_keywords_count: foundKeywords.length,
    suspicious_keywords_found: foundKeywords,
    is_ip_address: isIp,
    has_https: normalizedUrl.toLowerCase().startsWith('https://'),
    special_chars_count: specialCharsCount,
    has_url_encoding: hasUrlEncoding,
    tld,
    has_at_symbol: hasAtSymbol,
    double_slash_redirect: doubleSlashRedirect,
    hyphen_in_domain: hyphenInDomain,
    domain: hostname,
    protocol: normalizedUrl.toLowerCase().startsWith('https') ? 'HTTPS' : 'HTTP',
    path: pathname + search,
    entropy: Math.round(entropy * 100) / 100,
  };
}

function calculateEntropy(str: string): number {
  if (!str) return 0;
  const freq: Record<string, number> = {};
  for (const char of str) {
    freq[char] = (freq[char] || 0) + 1;
  }
  let entropy = 0;
  const len = str.length;
  for (const char in freq) {
    const p = freq[char] / len;
    entropy -= p * Math.log2(p);
  }
  return entropy;
}

export function evaluateDemoUrlRisk(features: UrlFeatures, rawUrl: string): {
  riskScore: number;
  prediction: Prediction;
  riskLevel: RiskLevel;
  confidence: number;
  explanations: ShapExplanationItem[];
  recommendation: SecurityRecommendation;
} {
  let score = 10; // Baseline benign score
  const explanations: ShapExplanationItem[] = [];

  // Known trusted whitelist check
  const trustedDomains = [
    'google.com', 'github.com', 'microsoft.com', 'apple.com',
    'amazon.com', 'wikipedia.org', 'cloudflare.com', 'gov', 'edu',
    'linkedin.com', 'twitter.com', 'youtube.com'
  ];

  const isKnownTrusted = trustedDomains.some(
    d => features.domain === d || features.domain.endsWith('.' + d)
  );

  // 1. IP Address Hostname
  if (features.is_ip_address) {
    score += 35;
    explanations.push({
      feature: 'is_ip_address',
      label: 'IP Address as Hostname',
      value: 'True (Raw IP used)',
      impact: +0.38,
      description: 'Attackers often use bare IP addresses to bypass standard domain name checks.',
      severity: 'critical'
    });
  } else {
    explanations.push({
      feature: 'is_ip_address',
      label: 'Standard Domain Name',
      value: 'False (Named Domain)',
      impact: -0.12,
      description: 'Uses a normal registered domain name rather than a raw IP address.',
      severity: 'benign'
    });
  }

  // 2. HTTPS Protocol
  if (!features.has_https) {
    score += 20;
    explanations.push({
      feature: 'protocol',
      label: 'Insecure Protocol (HTTP)',
      value: 'HTTP (No TLS/SSL)',
      impact: +0.22,
      description: 'The connection is not encrypted. Passwords and personal information can be intercepted.',
      severity: 'suspicious'
    });
  } else {
    score -= 5;
    explanations.push({
      feature: 'protocol',
      label: 'Encrypted Protocol (HTTPS)',
      value: 'HTTPS Active',
      impact: -0.15,
      description: 'URL uses HTTPS encryption, though some phishing sites also obtain free certificates.',
      severity: 'benign'
    });
  }

  // 3. Subdomain Stacking
  if (features.subdomains_count >= 3) {
    score += 22;
    explanations.push({
      feature: 'subdomains_count',
      label: 'Excessive Subdomains',
      value: `${features.subdomains_count} subdomains`,
      impact: +0.28,
      description: 'Multiple subdomains are often used to make fake websites look like real companies (e.g., paypal.com.verify.xyz).',
      severity: 'critical'
    });
  } else if (features.subdomains_count === 2) {
    score += 10;
    explanations.push({
      feature: 'subdomains_count',
      label: 'Elevated Subdomain Depth',
      value: '2 subdomains',
      impact: +0.12,
      description: 'Two subdomains observed.',
      severity: 'neutral'
    });
  } else {
    explanations.push({
      feature: 'subdomains_count',
      label: 'Standard Subdomain Hierarchy',
      value: `${features.subdomains_count} subdomains`,
      impact: -0.08,
      description: 'Normal subdomain structure typical of safe websites.',
      severity: 'benign'
    });
  }

  // 4. Suspicious Target Keywords
  if (features.suspicious_keywords_count > 0) {
    const kwImpact = Math.min(0.40, features.suspicious_keywords_count * 0.15);
    score += Math.min(30, features.suspicious_keywords_count * 15);
    explanations.push({
      feature: 'suspicious_keywords',
      label: 'Suspicious Keywords Found',
      value: `Found: [${features.suspicious_keywords_found.slice(0, 3).join(', ')}]`,
      impact: kwImpact,
      description: 'Contains words often used in phishing attacks to ask for logins, passwords, or urgent action.',
      severity: features.suspicious_keywords_count > 1 ? 'critical' : 'suspicious'
    });
  }

  // 5. At Symbol (@) Deception
  if (features.has_at_symbol) {
    score += 25;
    explanations.push({
      feature: 'has_at_symbol',
      label: '@ Character in URL',
      value: 'Present (@)',
      impact: +0.32,
      description: 'The @ symbol can trick users by displaying a trusted brand before routing to an attacker website.',
      severity: 'critical'
    });
  }

  // 6. High-Risk / Abused TLD
  if (HIGH_RISK_TLDS.includes(features.tld.toLowerCase())) {
    score += 18;
    explanations.push({
      feature: 'tld_risk',
      label: 'High-Risk Domain Extension',
      value: `.${features.tld}`,
      impact: +0.24,
      description: `The .${features.tld} domain extension is frequently associated with spam and phishing links.`,
      severity: 'suspicious'
    });
  }

  // 7. Hyphen in Domain (Typosquatting indicator)
  if (features.hyphen_in_domain) {
    score += 10;
    explanations.push({
      feature: 'hyphen_in_domain',
      label: 'Hyphenated Brand Name',
      value: 'Hyphen present in domain',
      impact: +0.14,
      description: 'Attackers often add hyphens to mimic real company names (e.g., apple-login-verify).',
      severity: 'neutral'
    });
  }

  // 8. Abnormal URL Length
  if (features.url_length > 75) {
    score += 12;
    explanations.push({
      feature: 'url_length',
      label: 'Unusually Long Web Address',
      value: `${features.url_length} characters`,
      impact: +0.16,
      description: 'Very long web addresses are often used to hide the true destination.',
      severity: 'suspicious'
    });
  } else {
    explanations.push({
      feature: 'url_length',
      label: 'Compact URL Structure',
      value: `${features.url_length} characters`,
      impact: -0.09,
      description: 'Length falls within the standard safe range (< 75 characters).',
      severity: 'benign'
    });
  }

  // 9. URL Hex Encoding
  if (features.has_url_encoding) {
    score += 8;
    explanations.push({
      feature: 'has_url_encoding',
      label: 'Encoded Characters in URL',
      value: 'Encoded sequences present',
      impact: +0.10,
      description: 'Encoded characters (%xx) can be used to hide words from simple security filters.',
      severity: 'neutral'
    });
  }

  // Whitelist mitigation
  if (isKnownTrusted && !features.is_ip_address && !features.has_at_symbol) {
    score = Math.min(score, 12);
  }

  // Clamp risk score
  const finalScore = Math.max(2, Math.min(99, score));

  // Determine Level and Prediction
  let riskLevel: RiskLevel = 'SAFE';
  let prediction: Prediction = 'legitimate';
  let confidence = 0.88;

  if (finalScore >= 80) {
    riskLevel = 'CRITICAL';
    prediction = 'phishing';
    confidence = 0.96;
  } else if (finalScore >= 60) {
    riskLevel = 'HIGH';
    prediction = 'phishing';
    confidence = 0.92;
  } else if (finalScore >= 40) {
    riskLevel = 'MEDIUM';
    prediction = 'suspicious';
    confidence = 0.84;
  } else if (finalScore >= 20) {
    riskLevel = 'LOW';
    prediction = 'legitimate';
    confidence = 0.89;
  } else {
    riskLevel = 'SAFE';
    prediction = 'legitimate';
    confidence = 0.97;
  }

  // Sort explanations by absolute impact descending
  explanations.sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));

  // Security Recommendation
  const recommendation = generateRecommendation(prediction, riskLevel, features, finalScore);

  return {
    riskScore: finalScore,
    prediction,
    riskLevel,
    confidence,
    explanations,
    recommendation,
  };
}

function generateRecommendation(
  prediction: Prediction,
  riskLevel: RiskLevel,
  features: UrlFeatures,
  score: number
): SecurityRecommendation {
  if (riskLevel === 'CRITICAL' || (riskLevel === 'HIGH' && prediction === 'phishing')) {
    return {
      status: 'danger',
      headline: 'Warning: Likely Phishing Website',
      advice: 'Do not enter passwords, credit card numbers, or personal information on this website. This link shows clear signs of being a phishing attempt.',
      actionPoints: [
        'Close this website immediately.',
        'If you opened this from an email or message, report the sender as phishing.',
        'Do not submit any login credentials or personal information.',
        'Add this website to your security blocklist.'
      ]
    };
  }

  if (riskLevel === 'MEDIUM' || prediction === 'suspicious') {
    return {
      status: 'caution',
      headline: 'Caution: Suspicious Signs Detected',
      advice: 'This website has several unusual patterns or lacks encryption. Double-check the company\'s real website before logging in.',
      actionPoints: [
        'Inspect the domain name carefully for subtle misspellings or lookalike letters.',
        features.has_https ? 'Check that the security certificate is issued to the real company.' : 'Warning: Unencrypted connection (HTTP); sensitive data can be snooped.',
        'Open the official service directly using a verified search or bookmark.'
      ]
    };
  }

  return {
    status: 'safe',
    headline: 'Website Appears Safe',
    advice: 'No common phishing patterns were found in this web address. The structure matches safe, standard websites.',
    actionPoints: [
      'The URL structure matches normal, safe web standards.',
      'Always check that you are on the intended official domain.',
      'Keep multi-factor authentication (MFA) enabled for your accounts.'
    ]
  };
}
