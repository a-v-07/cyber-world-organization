-- Restore official CWO division and partner logo references in the public content database.
-- The images are the original public assets from the legacy CWO website.
UPDATE divisions SET logo_path = 'https://cwo.pages.dev/assets/cca-logo.png', updated_at = CURRENT_TIMESTAMP WHERE slug = 'cca';
UPDATE divisions SET logo_path = 'https://cwo.pages.dev/assets/cs-logo.png', updated_at = CURRENT_TIMESTAMP WHERE slug = 'suraksha';
UPDATE divisions SET logo_path = 'https://cwo.pages.dev/assets/csci-logo.png', updated_at = CURRENT_TIMESTAMP WHERE slug = 'csci';
UPDATE divisions SET logo_path = 'https://cwo.pages.dev/assets/nhc-logo.png', updated_at = CURRENT_TIMESTAMP WHERE slug = 'nhc';
UPDATE divisions SET logo_path = 'https://cwo.pages.dev/assets/coders-flow-ai.jpg', updated_at = CURRENT_TIMESTAMP WHERE slug = 'coders';
UPDATE divisions SET logo_path = 'https://cwo.pages.dev/assets/dfot-logo.jpg', updated_at = CURRENT_TIMESTAMP WHERE slug = 'dfot';

UPDATE partners SET logo_path = 'https://cwo.pages.dev/assets/ncs-logo.jpg', updated_at = CURRENT_TIMESTAMP WHERE slug = 'ncs';
UPDATE partners SET logo_path = 'https://cwo.pages.dev/assets/aicte-logo.png', updated_at = CURRENT_TIMESTAMP WHERE slug = 'aicte';
UPDATE partners SET logo_path = 'https://cwo.pages.dev/assets/msme-logo.jpg', updated_at = CURRENT_TIMESTAMP WHERE slug = 'msme';
UPDATE partners SET logo_path = 'https://cwo.pages.dev/assets/dpiit-logo.png', updated_at = CURRENT_TIMESTAMP WHERE slug = 'startup-india';
