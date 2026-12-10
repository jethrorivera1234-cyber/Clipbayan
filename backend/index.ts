import { router, json, error, requireAuth } from '@appdeploy/sdk';
import { db } from '@appdeploy/sdk';

type Campaign = {
  id: string;
  title: string;
  brand: string;
  category: string;
  rate: number;
  budget: number;
  views: string;
  description: string;
  platform: string;
  accent: string;
  featured?: boolean;
};

const seedCampaigns: Campaign[] = [
  {
    id: 'cb-101',
    title: 'Turn podcast moments into viral clips',
    brand: 'The Local Mic',
    category: 'Podcast',
    rate: 450,
    budget: 25000,
    views: '1.2M',
    description:
      'Find the funniest, most useful moments from Filipino founder and creator conversations.',
    platform: 'TikTok · Reels · Shorts',
    accent: 'mint',
    featured: true,
  },
  {
    id: 'cb-102',
    title: 'Show the best of Filipino street food',
    brand: 'Kain Tayo PH',
    category: 'Food & Lifestyle',
    rate: 320,
    budget: 18000,
    views: '850K',
    description:
      'Cut mouth-watering food discoveries into short, story-first videos.',
    platform: 'TikTok · Reels',
    accent: 'peach',
  },
  {
    id: 'cb-103',
    title: 'Gaming highlights that hit different',
    brand: 'GG Pilipinas',
    category: 'Gaming',
    rate: 500,
    budget: 30000,
    views: '2.4M',
    description:
      'Clip clutch plays, funny reactions, and community moments from local gaming streams.',
    platform: 'TikTok · Shorts',
    accent: 'lilac',
  },
  {
    id: 'cb-104',
    title: 'Make money lessons easy to watch',
    brand: 'Peso Sense',
    category: 'Education',
    rate: 380,
    budget: 15000,
    views: '640K',
    description:
      'Turn practical money conversations into clear, engaging short videos.',
    platform: 'Reels · Shorts',
    accent: 'blue',
  },
  {
    id: 'cb-105',
    title: 'Travel gems around the islands',
    brand: 'Lakbay Stories',
    category: 'Travel',
    rate: 350,
    budget: 22000,
    views: '970K',
    description:
      'Give hidden Philippine destinations a second life through vertical clips.',
    platform: 'TikTok · Reels · Shorts',
    accent: 'peach',
  },
  {
    id: 'cb-106',
    title: 'Creator tools, tested in real life',
    brand: 'Gawa Digital',
    category: 'Technology',
    rate: 420,
    budget: 20000,
    views: '1.1M',
    description:
      'Make useful creator-tech tips quick, visual, and easy to share.',
    platform: 'Shorts · Reels',
    accent: 'mint',
  },
];

function userTable(prefix: string, userId: string) {
  const safe = userId.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 80);
  return prefix + '_' + safe;
}

async function ensureCampaigns() {
  const page = await db.list<Campaign>('campaigns', { limit: 30 });
  if (page.items.length === 0) {
    await db.add('campaigns', seedCampaigns);
    return seedCampaigns;
  }
  return page.items;
}

export const handler = router({
  'GET /api/_healthcheck': [async () => json({ message: 'Success' })],
  'GET /api/campaigns': [
    async () => {
      try {
        const campaigns = await ensureCampaigns();
        return json({ campaigns });
      } catch (e) {
        console.error('campaign_list_failed', e);
        return error('Campaigns are temporarily unavailable.', 503);
      }
    },
  ],
  'GET /api/dashboard': [
    requireAuth(),
    async ctx => {
      const applications = await db.list(
        'applications_' +
          ctx.user!.userId.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 80),
        { limit: 100 }
      );
      const submissions = await db.list(
        'submissions_' +
          ctx.user!.userId.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 80),
        { limit: 100 }
      );
      return json({
        applications: applications.items,
        submissions: submissions.items,
      });
    },
  ],
  'POST /api/applications': [
    requireAuth(),
    async ctx => {
      const body = ctx.body as {
        campaignId?: string;
        campaignTitle?: string;
        brand?: string;
      };
      if (!body?.campaignId || !body.campaignTitle || !body.brand)
        return error('Campaign details are required.', 400);
      const table = userTable('applications', ctx.user!.userId);
      const existing = await db.list<{ campaignId: string }>(table, {
        limit: 100,
      });
      if (existing.items.some(item => item.campaignId === body.campaignId))
        return error('You have already applied to this campaign.', 409);
      const now = new Date().toISOString();
      const [id] = await db.add(table, [
        {
          userId: ctx.user!.userId,
          campaignId: body.campaignId,
          campaignTitle: body.campaignTitle,
          brand: body.brand,
          status: 'pending',
          createdAt: now,
        },
      ]);
      if (!id)
        return error('Application could not be saved. Please try again.', 503);
      return json(
        {
          application: {
            id,
            campaignId: body.campaignId,
            campaignTitle: body.campaignTitle,
            brand: body.brand,
            status: 'pending',
            createdAt: now,
          },
        },
        201
      );
    },
  ],
  'POST /api/submissions': [
    requireAuth(),
    async ctx => {
      const body = ctx.body as {
        campaignId?: string;
        campaignTitle?: string;
        link?: string;
      };
      if (
        !body?.campaignId ||
        !body.campaignTitle ||
        !body.link ||
        !/^https?:\/\//i.test(body.link)
      )
        return error(
          'A campaign and valid public video URL are required.',
          400
        );
      const table = userTable('submissions', ctx.user!.userId);
      const now = new Date().toISOString();
      const [id] = await db.add(table, [
        {
          userId: ctx.user!.userId,
          campaignId: body.campaignId,
          campaignTitle: body.campaignTitle,
          link: body.link,
          status: 'pending',
          createdAt: now,
        },
      ]);
      if (!id) return error('Clip could not be saved. Please try again.', 503);
      return json(
        {
          submission: {
            id,
            campaignId: body.campaignId,
            campaignTitle: body.campaignTitle,
            link: body.link,
            status: 'pending',
            createdAt: now,
          },
        },
        201
      );
    },
  ],
  'POST /api/brand-requests': [
    async ctx => {
      const body = ctx.body as {
        brandName?: string;
        email?: string;
        brief?: string;
      };
      if (
        !body?.brandName?.trim() ||
        !body.email?.includes('@') ||
        !body.brief?.trim()
      )
        return error(
          'Please provide a brand name, valid email, and campaign brief.',
          400
        );
      const [id] = await db.add('brand_requests', [
        {
          brandName: body.brandName.trim(),
          email: body.email.trim(),
          brief: body.brief.trim(),
          status: 'new',
          createdAt: new Date().toISOString(),
        },
      ]);
      if (!id)
        return error('Request could not be saved. Please try again.', 503);
      return json({ received: true, requestId: id }, 201);
    },
  ],
});
