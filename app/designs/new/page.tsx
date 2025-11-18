'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function NewDesignPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    memberId: '',
    communityId: '',
    name: '',
    values: '',
    preferences: '',
    description: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/designs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberId: formData.memberId,
          communityId: formData.communityId || undefined,
          context: {
            name: formData.name || undefined,
            values: formData.values
              ? formData.values.split(',').map((v) => v.trim())
              : undefined,
            preferences: formData.preferences
              ? formData.preferences.split(',').map((p) => p.trim())
              : undefined,
            description: formData.description || undefined,
          },
        }),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to create design');
      }

      // Redirect to the design view page
      router.push(`/designs/${data.data.request.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen p-8 pb-20 max-w-2xl mx-auto">
      <div className="mb-6">
        <Link
          href="/"
          className="text-blue-600 dark:text-blue-400 hover:underline text-sm"
        >
          ← Back to Home
        </Link>
      </div>

      <h1 className="text-3xl font-bold mb-8">Create New Sigil Design</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Member ID */}
        <div>
          <label
            htmlFor="memberId"
            className="block text-sm font-medium mb-2"
          >
            Member ID *
          </label>
          <input
            type="text"
            id="memberId"
            required
            value={formData.memberId}
            onChange={(e) =>
              setFormData({ ...formData, memberId: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-900"
            placeholder="e.g., user-123"
          />
        </div>

        {/* Community ID */}
        <div>
          <label
            htmlFor="communityId"
            className="block text-sm font-medium mb-2"
          >
            Community ID (optional)
          </label>
          <input
            type="text"
            id="communityId"
            value={formData.communityId}
            onChange={(e) =>
              setFormData({ ...formData, communityId: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-900"
            placeholder="e.g., community-abc"
          />
        </div>

        {/* Name */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium mb-2">
            Name or Title
          </label>
          <input
            type="text"
            id="name"
            value={formData.name}
            onChange={(e) =>
              setFormData({ ...formData, name: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-900"
            placeholder="e.g., Alex the Builder"
          />
        </div>

        {/* Values */}
        <div>
          <label htmlFor="values" className="block text-sm font-medium mb-2">
            Values (comma-separated)
          </label>
          <input
            type="text"
            id="values"
            value={formData.values}
            onChange={(e) =>
              setFormData({ ...formData, values: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-900"
            placeholder="e.g., creativity, collaboration, growth"
          />
        </div>

        {/* Preferences */}
        <div>
          <label
            htmlFor="preferences"
            className="block text-sm font-medium mb-2"
          >
            Style Preferences (comma-separated)
          </label>
          <input
            type="text"
            id="preferences"
            value={formData.preferences}
            onChange={(e) =>
              setFormData({ ...formData, preferences: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-900"
            placeholder="e.g., geometric, minimalist, nature-inspired"
          />
        </div>

        {/* Description */}
        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium mb-2"
          >
            Additional Context
          </label>
          <textarea
            id="description"
            rows={4}
            value={formData.description}
            onChange={(e) =>
              setFormData({ ...formData, description: e.target.value })
            }
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-900"
            placeholder="Any additional information about the identity or design goals..."
          />
        </div>

        {error && (
          <div className="p-3 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full px-4 py-3 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
        >
          {loading ? 'Generating Design...' : 'Generate Sigil Design'}
        </button>
      </form>
    </main>
  );
}
