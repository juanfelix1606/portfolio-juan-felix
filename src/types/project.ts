export type Project = {
  slug: string;
  title: string;
  description: string;
  tags: string[];
  repoUrl: string | null;
  liveUrl: string | null;
  featured: boolean;
};
