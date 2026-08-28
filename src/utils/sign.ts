import CryptoJS from 'crypto-js'

export interface LoginBody {
  countryCode: string
  password: string
  email?: string
  phoneNumber?: string
}

export function createLoginSign(body: LoginBody, appSecret: string,): string {
  // 把请求体转换成字符串bodyText
  const bodyText = JSON.stringify(body)
  // 用body和appSecret进行加密
  const hash = CryptoJS.HmacSHA256(bodyText, appSecret)
  // 返回一个 Base64 字符串
  return CryptoJS.enc.Base64.stringify(hash)
}