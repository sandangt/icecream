import { API_PATHS } from '@/lib/constants'
import { CONSUL_URL } from '@/lib/env'
import { api } from '@/lib/rest-client'
import { generateUrl } from '@/lib/utils'
import { CreateOrderRequest, CreateOrderResponse, OrderExtended, Session } from '@/models'

export const requestCreateOrder = async (
  session: Session,
  payload: CreateOrderRequest,
): Promise<CreateOrderResponse> => {
  const url = generateUrl(CONSUL_URL, [API_PATHS.ORDER])
  return await api.post<CreateOrderResponse>(url, session, payload)
}

export const fetchOrders = async (session: Session): Promise<OrderExtended[]> => {
  const url = generateUrl(CONSUL_URL, [API_PATHS.ORDER])
  try {
    return await api.get<OrderExtended[]>(url, session)
  } catch (err) {
    return []
  }
}

export const fetchOrderById = async (session: Session, id: string): Promise<OrderExtended> => {
  const url = generateUrl(CONSUL_URL, [API_PATHS.ORDER, encodeURIComponent(id)])
  return await api.get<OrderExtended>(url, session)
}
