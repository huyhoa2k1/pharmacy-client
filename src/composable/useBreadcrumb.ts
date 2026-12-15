import { CategoryService } from '@/api/services/category'

interface ICategoryCrumb {
  id: number
  name: string
}

const cache = {
  trail: new Map<number, ICategoryCrumb[]>(),
}

export function useBreadcrumb() {
  // Returns [parent?, category] so breadcrumbs can show the full path.
  const getCategoryTrail = async (id: number): Promise<ICategoryCrumb[]> => {
    const cached = cache.trail.get(id)
    if (cached) {
      return cached
    }

    const category = await CategoryService.getCategoryById(id)
    const trail: ICategoryCrumb[] = []
    if (category.parentId && category.parentName) {
      trail.push({ id: category.parentId, name: category.parentName })
    }
    trail.push({ id: category.id, name: category.name })

    cache.trail.set(id, trail)
    return trail
  }

  return { getCategoryTrail }
}
