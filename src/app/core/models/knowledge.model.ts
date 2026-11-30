export interface KnowledgeArticle {
  id: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  author: string;
}

export const KNOWLEDGE_CATEGORIES = [
  'Network',
  'Hardware',
  'Software',
  'Email',
  'Account Access',
  'Security',
] as const;