import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen p-8 pb-20 gap-16 sm:p-20">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Avatar & Sigil Designer</h1>

        <div className="mb-12">
          <p className="text-lg mb-4">
            AI-powered symbolic identity designer for members and communities.
          </p>
          <p className="text-gray-600 dark:text-gray-400">
            Create meaningful symbolic representations through AI-generated motifs,
            color palettes, and symbolic descriptions.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Link
            href="/designs/new"
            className="p-6 border border-gray-300 dark:border-gray-700 rounded-lg hover:border-gray-400 dark:hover:border-gray-600 transition-colors"
          >
            <h2 className="text-2xl font-semibold mb-2">Create New Design →</h2>
            <p className="text-gray-600 dark:text-gray-400">
              Generate a new sigil design specification
            </p>
          </Link>

          <Link
            href="/designs"
            className="p-6 border border-gray-300 dark:border-gray-700 rounded-lg hover:border-gray-400 dark:hover:border-gray-600 transition-colors"
          >
            <h2 className="text-2xl font-semibold mb-2">View Designs →</h2>
            <p className="text-gray-600 dark:text-gray-400">
              Browse existing sigil specifications
            </p>
          </Link>
        </div>
      </div>
    </main>
  );
}
