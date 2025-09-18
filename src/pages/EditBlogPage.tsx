import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { api, endpoints } from '../utils/api';
import { BlogEditor } from '../components/editor/BlogEditor';
import toast from 'react-hot-toast';
import { Loader2, Save, Eye, ArrowLeft } from 'lucide-react';

interface BlogFormData {
  title: string;
  excerpt: string;
  category: string;
  tags: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  status: 'draft' | 'published' | 'archived';
}

interface Blog {
  _id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  author: {
    _id: string;
    username: string;
  };
  tags: string[];
  category: string;
  status: string;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string[];
}

export const EditBlogPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [content, setContent] = useState('');
  const [isPreview, setIsPreview] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<BlogFormData>();

  const status = watch('status');

  // Fetch blog data
  const { data: blog, isLoading: isBlogLoading, error } = useQuery<Blog>(
    ['blog', id],
    async () => {
      const response = await api.get(endpoints.blogs.get(id!));
      return response.data.blog;
    },
    {
      enabled: !!id,
      onSuccess: (data) => {
        setValue('title', data.title);
        setValue('excerpt', data.excerpt);
        setValue('category', data.category);
        setValue('tags', data.tags.join(', '));
        setValue('status', data.status as any);
        setValue('seoTitle', data.seoTitle || '');
        setValue('seoDescription', data.seoDescription || '');
        setValue('seoKeywords', data.seoKeywords?.join(', ') || '');
        setContent(data.content);
      },
    }
  );

  const updateBlogMutation = useMutation(
    async (blogData: any) => {
      const response = await api.put(endpoints.blogs.update(id!), blogData);
      return response.data;
    },
    {
      onSuccess: (data) => {
        queryClient.invalidateQueries(['blogs']);
        queryClient.invalidateQueries(['blog', id]);
        toast.success('Blog updated successfully!');
        navigate(`/blog/${data.blog.slug}`);
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.message || 'Failed to update blog');
      },
    }
  );

  const onSubmit = async (data: BlogFormData) => {
    if (!content.trim()) {
      toast.error('Blog content is required');
      return;
    }

    setIsLoading(true);
    try {
      const blogData = {
        ...data,
        content,
        tags: data.tags ? data.tags.split(',').map(tag => tag.trim()) : [],
        seoKeywords: data.seoKeywords ? data.seoKeywords.split(',').map(keyword => keyword.trim()) : [],
      };

      await updateBlogMutation.mutateAsync(blogData);
    } finally {
      setIsLoading(false);
    }
  };

  const categories = [
    'General',
    'Technology',
    'Lifestyle',
    'Travel',
    'Food',
    'Health',
    'Business',
    'Education',
    'Entertainment',
    'Sports',
  ];

  if (isBlogLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (error || !blog) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Blog not found</h2>
          <p className="text-gray-600 mb-4">The blog you're looking for doesn't exist.</p>
          <button
            onClick={() => navigate('/my-blogs')}
            className="btn-primary"
          >
            Go to My Blogs
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <button
            onClick={() => navigate('/my-blogs')}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to My Blogs
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Edit Blog Post</h1>
          <p className="text-gray-600 mt-2">Update your blog post</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Basic Information</h2>
            
            <div className="space-y-6">
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                  Title *
                </label>
                <input
                  {...register('title', {
                    required: 'Title is required',
                    maxLength: {
                      value: 200,
                      message: 'Title cannot exceed 200 characters',
                    },
                  })}
                  type="text"
                  className="input-field"
                  placeholder="Enter your blog title"
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="excerpt" className="block text-sm font-medium text-gray-700 mb-2">
                  Excerpt
                </label>
                <textarea
                  {...register('excerpt', {
                    maxLength: {
                      value: 500,
                      message: 'Excerpt cannot exceed 500 characters',
                    },
                  })}
                  rows={3}
                  className="input-field"
                  placeholder="Brief description of your blog post"
                />
                {errors.excerpt && (
                  <p className="mt-1 text-sm text-red-600">{errors.excerpt.message}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    {...register('category')}
                    className="input-field"
                  >
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="tags" className="block text-sm font-medium text-gray-700 mb-2">
                    Tags
                  </label>
                  <input
                    {...register('tags')}
                    type="text"
                    className="input-field"
                    placeholder="react, javascript, tutorial (comma separated)"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <div className="flex gap-4">
                  <label className="flex items-center">
                    <input
                      {...register('status')}
                      type="radio"
                      value="draft"
                      className="mr-2"
                    />
                    <span className="text-gray-700">Draft</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      {...register('status')}
                      type="radio"
                      value="published"
                      className="mr-2"
                    />
                    <span className="text-gray-700">Published</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      {...register('status')}
                      type="radio"
                      value="archived"
                      className="mr-2"
                    />
                    <span className="text-gray-700">Archived</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Content</h2>
              <button
                type="button"
                onClick={() => setIsPreview(!isPreview)}
                className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900"
              >
                <Eye className="h-4 w-4" />
                {isPreview ? 'Edit' : 'Preview'}
              </button>
            </div>

            {isPreview ? (
              <div 
                className="prose-custom max-w-none"
                dangerouslySetInnerHTML={{ __html: content }}
              />
            ) : (
              <BlogEditor
                value={content}
                onChange={setContent}
                placeholder="Start writing your blog post..."
                height={500}
              />
            )}
          </div>

          <div className="card">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">SEO Settings</h2>
            
            <div className="space-y-6">
              <div>
                <label htmlFor="seoTitle" className="block text-sm font-medium text-gray-700 mb-2">
                  SEO Title
                </label>
                <input
                  {...register('seoTitle', {
                    maxLength: {
                      value: 60,
                      message: 'SEO title cannot exceed 60 characters',
                    },
                  })}
                  type="text"
                  className="input-field"
                  placeholder="SEO optimized title for search engines"
                />
                {errors.seoTitle && (
                  <p className="mt-1 text-sm text-red-600">{errors.seoTitle.message}</p>
                )}
                <p className="mt-1 text-sm text-gray-500">
                  Recommended: 50-60 characters
                </p>
              </div>

              <div>
                <label htmlFor="seoDescription" className="block text-sm font-medium text-gray-700 mb-2">
                  SEO Description
                </label>
                <textarea
                  {...register('seoDescription', {
                    maxLength: {
                      value: 160,
                      message: 'SEO description cannot exceed 160 characters',
                    },
                  })}
                  rows={3}
                  className="input-field"
                  placeholder="Meta description for search engines"
                />
                {errors.seoDescription && (
                  <p className="mt-1 text-sm text-red-600">{errors.seoDescription.message}</p>
                )}
                <p className="mt-1 text-sm text-gray-500">
                  Recommended: 150-160 characters
                </p>
              </div>

              <div>
                <label htmlFor="seoKeywords" className="block text-sm font-medium text-gray-700 mb-2">
                  SEO Keywords
                </label>
                <input
                  {...register('seoKeywords')}
                  type="text"
                  className="input-field"
                  placeholder="keyword1, keyword2, keyword3 (comma separated)"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={() => navigate('/my-blogs')}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary flex items-center gap-2"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Update Blog
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

