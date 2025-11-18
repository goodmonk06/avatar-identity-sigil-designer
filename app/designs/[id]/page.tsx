import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { SigilMotif, ColorSymbol } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function DesignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const design = await prisma.sigilDesignRequest.findUnique({
    where: { id },
    include: {
      specs: {
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!design || design.specs.length === 0) {
    notFound();
  }

  const spec = design.specs[0];
  const motifs = spec.motifsJson as unknown as SigilMotif[];
  const colorPalette = spec.colorPaletteJson as unknown as ColorSymbol[];
  const styleKeywords = spec.styleKeywordsJson as unknown as string[];
  const context = design.contextJson as any;

  return (
    <main className="min-h-screen p-8 pb-20">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6">
          <Link
            href="/designs"
            className="text-blue-600 dark:text-blue-400 hover:underline text-sm"
          >
            ← Back to All Designs
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">
            {context.name || 'Sigil Design'}
          </h1>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <p>Member ID: {design.memberId}</p>
            {design.communityId && <p>Community: {design.communityId}</p>}
            <p>
              Created: {new Date(design.requestedAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* Style Keywords */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-3">Style</h2>
          <div className="flex gap-2 flex-wrap">
            {styleKeywords.map((keyword, idx) => (
              <span
                key={idx}
                className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded"
              >
                {keyword}
              </span>
            ))}
          </div>
        </div>

        {/* Color Palette */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-3">Color Palette</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {colorPalette.map((color, idx) => (
              <div
                key={idx}
                className="border border-gray-300 dark:border-gray-700 rounded-lg overflow-hidden"
              >
                <div
                  className="h-24 w-full"
                  style={{ backgroundColor: color.hex }}
                />
                <div className="p-3">
                  <div className="font-semibold">{color.name}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 font-mono">
                    {color.hex}
                  </div>
                  <div className="text-sm mt-2">{color.symbolism}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Motifs */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-3">Symbolic Motifs</h2>
          <div className="space-y-4">
            {motifs.map((motif, idx) => (
              <div
                key={idx}
                className="border border-gray-300 dark:border-gray-700 rounded-lg p-4"
              >
                <h3 className="font-semibold text-lg mb-2">{motif.name}</h3>
                <div className="mb-2">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Meaning:
                  </span>{' '}
                  {motif.meaning}
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    Visual:
                  </span>{' '}
                  {motif.visualDescription}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Description */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-3">Full Description</h2>
          <div className="prose dark:prose-invert max-w-none border border-gray-300 dark:border-gray-700 rounded-lg p-6">
            <div
              dangerouslySetInnerHTML={{
                __html: spec.descriptionMarkdown
                  .replace(/^# /gm, '<h1>')
                  .replace(/\n/g, '<br/>')
                  .replace(/<h1>/g, '<h1 class="text-2xl font-bold mb-4">')
                  .replace(/## /g, '<h2 class="text-xl font-semibold mt-6 mb-3">')
                  .replace(/### /g, '<h3 class="text-lg font-semibold mt-4 mb-2">')
                  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'),
              }}
            />
          </div>
        </div>

        {/* Export Options */}
        <div className="border-t border-gray-300 dark:border-gray-700 pt-8">
          <h2 className="text-xl font-semibold mb-3">
            Using This Specification
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            This symbolic specification can be used as input for various design
            tools:
          </p>
          <ul className="list-disc list-inside text-gray-600 dark:text-gray-400 space-y-1">
            <li>AI image generators (DALL-E, Midjourney, Stable Diffusion)</li>
            <li>Graphic design software (Figma, Illustrator, Canva)</li>
            <li>Custom visualization tools and renderers</li>
            <li>Avatar generation systems</li>
          </ul>

          <button
            onClick={() => {
              const exportData = {
                motifs,
                colorPalette,
                styleKeywords,
                description: spec.descriptionMarkdown,
              };
              navigator.clipboard.writeText(JSON.stringify(exportData, null, 2));
              alert('Specification JSON copied to clipboard!');
            }}
            className="mt-4 px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
          >
            Copy JSON Specification
          </button>
        </div>
      </div>
    </main>
  );
}
