/* CWO collaboration detail page. External file so the CSP can block inline scripts. */
(() => {
  'use strict';

  const params = new URLSearchParams(location.search);
  const name = params.get('name') || 'Collaboration reference';
  const requestedSlug = (params.get('slug') || '').toLowerCase();
  const title = document.getElementById('title');
  const description = document.getElementById('description');
  const external = document.getElementById('external');

  if (title) title.textContent = name;
  document.title = name + ' | CWO collaboration reference';

  // Carousel names are descriptive; resolve them to stable keys used by this page.
  // This prevents valid cards from falling through to a generic description.
  const aliases = [
    [/befojji-opsec-squad/, 'befojji-opsec-squad'],
    [/befojji/, 'befojji'],
    [/cyber-crime-agency|\bcca\b/, 'cyber-crime-agency'],
    [/digital-forensic|dfotl|forensic-operations/, 'dfotl'],
    [/cyber-suraksha|suraksha/, 'cyber-suraksha'],
    [/cyber-security-council|\bcsci\b/, 'csci'],
    [/all-india-council|\baicte\b/, 'aicte-portal'],
    [/n00b|hack3r-community|\bnhc\b/, 'nhc'],
    [/national-career-service|\bncs\b/, 'ncs'],
    [/delhi-police/, 'delhi-police-public-reference'],
    [/vulnfreak/, 'vulnfreak'],
    [/missionit-education/, 'missionit-education'],
    [/hac-security/, 'hac-security'],
    [/startup-india|\bdpiit\b/, 'dpiit'],
    [/ministry-of-msme|\bmsme\b/, 'msme'],
    [/owasp-gurugram/, 'owasp-gurugram-chapter'],
    [/cyber-world-organization|\bcwo\b/, 'cyber-world-organization']
  ];
  const key = aliases.find(([pattern]) => pattern.test(requestedSlug))?.[1] || requestedSlug;

  const descriptions = {
    'aicte-portal': 'This entry points visitors toward the AICTE ecosystem and the National Internship Portal. Review the portal listing for current eligibility and application details.',
    'aicte-internship-portal': 'This entry points visitors to the National Internship Portal, where current internship listings and their application terms can be reviewed.',
    'cyber-crime-agency': "Cyber Crime Agency (CCA) is listed among CWO-associated initiatives in the supplied material. This records that reference without claiming law-enforcement authority or government affiliation.",
    'dfotl': 'DFOTL refers to Digital Forensics Operations & Training Labs, named in the supplied material in connection with digital-forensics learning and training.',
    'delhi-police-public-reference': 'Delhi Police is included as a public reference in the supplied material. This listing does not imply endorsement, sponsorship, or a formal partnership with CWO.',
    'cyber-world-organization': 'Cyber World Organization (CWO) is the organisation hosting this collaboration directory.',
    'cwo-letterhead': 'This entry refers to the original CWO letterhead and supporting reference documents supplied for the website.',
    'nhc': 'N00B Hack3r Community logo supplied for the CWO reference carousel. This entry records the supplied logo and does not independently verify a current formal partnership.',
    'ncs': 'National Career Service is a public career and employment-services reference. Visit its official portal for current services and information.',
    'dpiit': 'Department for Promotion of Industry and Internal Trade (DPIIT) public reference logo supplied for the CWO carousel. Inclusion does not imply endorsement or formal affiliation.',
    'msme': 'Ministry of Micro, Small and Medium Enterprises public reference. This listing is informational and does not by itself establish endorsement or formal affiliation.',
    'befojji': 'BeFojji / BeFojji Civil Squad is listed as a reference from the supplied CWO letterhead. Visit its official website for current information.',
    'befojji-opsec-squad': 'BeFojji OPSEC Squad logo supplied for the CWO collaboration carousel. This is a reference listing and does not independently verify a formal partnership.',
    'cyber-suraksha': 'Cyber Suraksha is presented in the CWO materials as a cyber-safety and awareness initiative.',
    'csci': 'Cyber Security Council of India (CSCI) is included as a public reference from the supplied CWO materials. Inclusion does not independently verify a formal partnership.',
    'vulnfreak': 'VulnFreak logo supplied for the CWO collaboration carousel. This page records the provided reference without asserting a formal partnership.',
    'missionit-education': 'MissionIT Education logo supplied for the CWO collaboration carousel. This page records the provided reference without asserting a formal partnership.',
    'hac-security': 'HAC Security logo supplied for the CWO collaboration carousel. This page records the provided reference without asserting a formal partnership.',
    'owasp-gurugram-chapter': 'OWASP Gurugram Chapter is a public community reference. Visit the official chapter page for current information.'
  };

  if (description) {
    description.textContent = descriptions[key] || 'This name appears in the CWO-supplied letterhead/reference material. This page provides a dedicated place to review the reference. Consult the organisation’s own verified public channels for its current purpose and activities. The listing alone does not establish a current formal partnership or endorsement.';
  }

  const links = {
    'befojji': 'https://befojji.in/',
    'befojji-opsec-squad': 'https://befojji.in/',
    'owasp-gurugram-chapter': 'https://owasp.github.io/www-chapter-gurugram/',
    'delhi-police-public-reference': 'https://www.delhipolice.gov.in/',
    'aicte-internship-portal': 'https://internship.aicte-india.org/internships',
    'aicte-portal': 'https://internship.aicte-india.org/',
    'cyber-crime-agency': 'https://in.linkedin.com/company/cyber-crime-agency',
    'cyber-world-organization': 'https://in.linkedin.com/company/cyber-world-org',
    'ncs': 'https://www.ncs.gov.in/',
    'dpiit': 'https://dpiit.gov.in/',
    'msme': 'https://msme.gov.in/'
  };
  const url = links[key];
  if (url && external) {
    external.href = url;
    external.hidden = false;
    external.target = '_blank';
    external.rel = 'noopener noreferrer';
  }
})();
