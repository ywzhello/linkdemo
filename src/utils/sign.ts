// npm install crypto-js
// 引入第三方库crypto-js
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
  // 使用 AppSecret 作为密钥，对步骤body转换的字符串进行HMAC-SHA256 加密。
  const hash = CryptoJS.HmacSHA256(bodyText, appSecret)
  // 将加密后的二进制结果转换为Base64编码
  return CryptoJS.enc.Base64.stringify(hash)
}