export enum EPaymentMethod {
  CASH = 'CASH',
  CARD = 'CARD',
}

export enum EOrderStatus {
  PENDING_CONFIRM = 'PENDING_CONFIRM',
  CONFIRMED = 'CONFIRMED',
  PACKING = 'PACKING',
  DELIVERY = 'DELIVERY',
  DELIVERED = 'DELIVERED',
  COMPLETE = 'COMPLETE',
  CANCEL = 'CANCEL',
}

export type TCancelledBy = 'CUSTOMER' | 'ADMIN' | 'SYSTEM'

export interface ICancelPayload {
  reason: string
  note?: string
  cancelledBy: 'CUSTOMER' | 'ADMIN'
}

// Phải khớp với tập lý do mà backend chấp nhận
export const CUSTOMER_CANCEL_REASONS = [
  'CHANGED_MIND',
  'ORDERED_BY_MISTAKE',
  'FOUND_BETTER_PRICE',
  'WRONG_ADDRESS',
  'OTHER',
] as const
export const ADMIN_CANCEL_REASONS = [
  'OUT_OF_STOCK',
  'CUSTOMER_UNREACHABLE',
  'INVALID_PRESCRIPTION',
  'OTHER',
] as const

// Khớp bảng chuyển trạng thái ở backend
export const ORDER_TRANSITIONS: Record<EOrderStatus, EOrderStatus[]> = {
  [EOrderStatus.PENDING_CONFIRM]: [EOrderStatus.CONFIRMED, EOrderStatus.CANCEL],
  [EOrderStatus.CONFIRMED]: [EOrderStatus.PACKING, EOrderStatus.CANCEL],
  [EOrderStatus.PACKING]: [EOrderStatus.DELIVERY, EOrderStatus.CANCEL],
  [EOrderStatus.DELIVERY]: [EOrderStatus.DELIVERED],
  [EOrderStatus.DELIVERED]: [EOrderStatus.COMPLETE],
  [EOrderStatus.COMPLETE]: [],
  [EOrderStatus.CANCEL]: [],
}

export interface ICreateOrderRequest {
  paymentMethod: EPaymentMethod
  shippingAddress: {
    province: string
    district: string
    ward: string
    address: string
    fullname: string
    phone: string
    latitude?: number | null
    longitude?: number | null
  }
  orderItems: {
    productId: number
    amount: number
  }[]
}

export interface IOrderResponse {
  id: number
  paymentMethod: EPaymentMethod
  status: EOrderStatus
  totalPrice: number
  isPaid: boolean
  orderCode: string
  userId: number
  shippingFee?: number
  distanceKm?: number | null
  storeName?: string | null
  cancelReason?: string | null
  cancelNote?: string | null
  cancelledBy?: TCancelledBy | null
  cancelledAt?: string | null
  shippingAddress: {
    province: string
    district: string
    ward: string
    address: string
    fullname: string
    phone: string
  }
  orderItems: {
    productId: number
    amount: number
    price: number
    productName: string
  }[]
  createdAt: string
  updatedAt: string
}
