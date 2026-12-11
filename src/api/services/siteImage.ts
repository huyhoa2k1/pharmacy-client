import axiosInstance from '@/helpers/https'
import type { ISiteImages, SiteImageSlot } from '@/api/models/siteImage'
import type { IUploadAssetResponse } from '@/api/models/asset'

export class SiteImageService {
  public static readonly getAll: () => Promise<ISiteImages> = async () =>
    axiosInstance.get<ISiteImages>('/site-images').then((res) => res.data)

  public static readonly replace: (slot: SiteImageSlot, urls: string[]) => Promise<string[]> =
    async (slot, urls) =>
      axiosInstance.put<string[]>(`/site-images/${slot}`, urls).then((res) => res.data)

  public static readonly upload: (file: File) => Promise<IUploadAssetResponse> = async (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return axiosInstance
      .post<IUploadAssetResponse>('/assets/upload-site-image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      })
      .then((res) => res.data)
  }
}
