import { EOrderStatus } from '@/api/models/order'
import i18n from '@/i18n'

export const formatPrice = (price: number): string => {
  return price.toLocaleString('vi-VN', { style: 'currency', currency: 'VND' })
}

export const formatStatusOrder = (status: EOrderStatus) => {
  const { t } = i18n.global
  const statusMap: Record<EOrderStatus, Record<string, string>> = {
    [EOrderStatus.PENDING_CONFIRM]: { color: '#475569', text: t('orderStatus.pendingConfirm') },
    [EOrderStatus.CONFIRMED]: { color: '#0891B2', text: t('orderStatus.confirmed') },
    [EOrderStatus.PACKING]: { color: '#7C3AED', text: t('orderStatus.packing') },
    [EOrderStatus.DELIVERY]: { color: '#164E63', text: t('orderStatus.delivery') },
    [EOrderStatus.DELIVERED]: { color: '#0D9488', text: t('orderStatus.delivered') },
    [EOrderStatus.COMPLETE]: { color: '#059669', text: t('orderStatus.complete') },
    [EOrderStatus.CANCEL]: { color: '#DC2626', text: t('orderStatus.cancel') },
  }
  return statusMap[status]
}
