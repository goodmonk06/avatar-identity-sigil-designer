import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { DesignSpecCard } from '@/components/DesignSpecCard';

export const dynamic = 'force-dynamic';

export default async function DesignsPage() {
  const designs = await prisma.sigilDesignRequest.findMany({
    include: {
      specs: {
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
    orderBy: { requestedAt: 'desc' },
  });

  return (
    <main className="min-h-screen p-8 pb-20">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <Link
              href="/"
              className="text-blue-600 dark:text-blue-400 hover:underline text-sm mb-2 block"
            >
              ← Back to Home
            </Link>
            <h1 className="text-3xl font-bold">All Sigil Designs</h1>
          </div>
          <Link
            href="/designs/new"
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Create New Design
          </Link>
        </div>

        {designs.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              No designs yet. Create your first sigil design!
            </p>
            <Link
              href="/designs/new"
              className="inline-block px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Create Design
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {designs.map((design) => (
              <div key={design.id}>
                {design.specs[0] && (
                  <DesignSpecCard
                    spec={design.specs[0]}
                    requestId={design.id}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
