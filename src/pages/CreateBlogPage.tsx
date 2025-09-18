import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from 'react-query';
import { api, endpoints } from '../utils/api';
import { BlogEditor } from '../components/editor/BlogEditor';
import toast from 'react-hot-toast';
import { Loader2, Save, Eye } from 'lucide-react';

interface BlogFormData {
  title: string;
  excerpt: string;
  category: string;
  tags: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  status: 'draft' | 'published';
}

export const CreateBlogPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [content, setContent] = useState('');
  const [isPreview, setIsPreview] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<BlogFormData>({
    defaultValues: {
      status: 'draft',
      category: 'General',
    },
  });

  const status = watch('status');

  const createBlogMutation = useMutation(
    async (blogData: any) => {
      const response = await api.post(endpoints.blogs.create, blogData);
      return response.data;
    },
    {
      onSuccess: (data) => {
        queryClient.invalidateQueries(['blogs']);
        toast.success('Blog created successfully!');
        navigate(`/blog/${data.blog.slug}`);
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.message || 'Failed to create blog');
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

      await createBlogMutation.mutateAsync(blogData);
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

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create New Blog Post</h1>
          <p className="text-gray-600 mt-2">Share your thoughts and ideas with the world</p>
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
              {status === 'draft' ? 'Save as Draft' : 'Publish Blog'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

