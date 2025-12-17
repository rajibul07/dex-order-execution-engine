export type OrderSide= 'buy' | 'sell';

export interface CreateOrderRequest{
    pair:string
    side:OrderSide
    amount:number
    slippage:number
}

export interface OrderResult{
    orderId:string
}