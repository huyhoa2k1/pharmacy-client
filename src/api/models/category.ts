export interface IGetCategoryResponse {
  id: number
  name: string
  slug: string
  imageUrl?: string | null
  createdAt: string
  updatedAt: string
  parentId?: number | null
  parentName?: string | null
}

export interface ICategoryTreeNode {
  id: number
  name: string
  slug: string
  imageUrl?: string | null
  children: ICategoryTreeNode[]
}
