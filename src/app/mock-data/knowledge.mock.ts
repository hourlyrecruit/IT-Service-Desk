import { KnowledgeArticle } from '../core/models';

const now = '2026-11-01T09:00:00.000Z';

export const MOCK_KNOWLEDGE: KnowledgeArticle[] = [
  { id: 'k1', title: 'Cannot connect to VPN', category: 'Network', summary: 'Steps to troubleshoot VPN connection issues.', content: '1. Check internet connection.\n2. Restart VPN client.\n3. Verify credentials.\n4. Contact IT if issue persists.', tags: ['vpn', 'network'], createdAt: now, updatedAt: now, author: 'IT Admin' },
  { id: 'k2', title: 'Printer not responding', category: 'Hardware', summary: 'Troubleshoot printer connectivity.', content: '1. Check power and cables.\n2. Restart printer.\n3. Reinstall driver.\n4. Clear print queue.', tags: ['printer', 'hardware'], createdAt: now, updatedAt: now, author: 'IT Admin' },
  { id: 'k3', title: 'Reset Windows password', category: 'Account Access', summary: 'How to reset your domain password.', content: 'Use self-service portal or contact IT support. Password must be 12 chars with symbols.', tags: ['password', 'account'], createdAt: now, updatedAt: now, author: 'IT Admin' },
  { id: 'k4', title: 'Outlook not syncing', category: 'Email', summary: 'Fix Outlook sync issues.', content: '1. Check network.\n2. Rebuild OST.\n3. Re-add account.\n4. Update Outlook.', tags: ['outlook', 'email'], createdAt: now, updatedAt: now, author: 'IT Admin' },
  { id: 'k5', title: 'Install software request', category: 'Software', summary: 'Process for requesting new software.', content: 'Submit a ticket with software name and justification. IT reviews and installs.', tags: ['software', 'install'], createdAt: now, updatedAt: now, author: 'IT Admin' },
  { id: 'k6', title: 'Phishing email awareness', category: 'Security', summary: 'How to identify phishing.', content: 'Do not click unknown links. Report suspicious emails to IT security.', tags: ['security', 'phishing'], createdAt: now, updatedAt: now, author: 'IT Admin' },
  { id: 'k7', title: 'Wi-Fi drops frequently', category: 'Network', summary: 'Resolve intermittent Wi-Fi.', content: 'Update drivers, change channel, check router placement.', tags: ['wifi', 'network'], createdAt: now, updatedAt: now, author: 'IT Admin' },
  { id: 'k8', title: 'Laptop slow performance', category: 'Hardware', summary: 'Speed up slow laptop.', content: 'Close apps, disable startup programs, run disk cleanup, check malware.', tags: ['laptop', 'performance'], createdAt: now, updatedAt: now, author: 'IT Admin' },
];