import axiosInstance from '@/helpers/https'
import type { IGetCategoryResponse, ICategoryTreeNode } from '../models/category'
import type { IPageResponse } from '../models/product'
import type { IPagerRequest } from '../models/pager'
import { fetchAllPages } from './pager'

export interface ICategoryQueryRequest {
  pager?: IPagerRequest
}

export class CategoryService {
  public static readonly getCategoriesPage: (
    request: ICategoryQueryRequest,
  ) => Promise<IPageResponse<IGetCategoryResponse>> = async (request) =>
    axiosInstance.post('/categories/getAllCategories', request).then((res) => res.data)

  public static readonly getAllCategories: () => Promise<IGetCategoryResponse[]> = async () =>
    fetchAllPages(CategoryService.getCategoriesPage, {})

  public static readonly getCategoryTree: () => Promise<ICategoryTreeNode[]> = async () =>
    axiosInstance.get<ICategoryTreeNode[]>('/categories/tree').then((res) => res.data)

  public static readonly getCategoryById: (id: number) => Promise<IGetCategoryResponse> = async (
    id,
  ) => axiosInstance.get<IGetCategoryResponse>(`/categories/${id}`).then((res) => res.data)

  // parentId: omitted on create = top-level.
  public static readonly createCategory: (
    name: string,
    slug: string,
    imageUrl?: string,
    parentId?: number | null,
  ) => Promise<IGetCategoryResponse> = async (name, slug, imageUrl, parentId) =>
    axiosInstance
      .post<IGetCategoryResponse>('/categories', { name, slug, imageUrl, parentId })
      .then((res) => res.data)

  // imageUrl: undefined keeps the current image, '' clears it.
  // parentId: undefined keeps the parent, 0 detaches to top-level.
  public static readonly updateCategory: (
    id: number,
    name: string,
    slug: string,
    imageUrl?: string,
    parentId?: number,
  ) => Promise<IGetCategoryResponse> = async (id, name, slug, imageUrl, parentId) =>
    axiosInstance
      .patch<IGetCategoryResponse>(`/categories/${id}`, { name, slug, imageUrl, parentId })
      .then((res) => res.data)

  public static readonly deleteCategory: (id: number) => Promise<void> = async (id) =>
    axiosInstance.delete<void>(`/categories/${id}`).then((res) => res.data)
}
